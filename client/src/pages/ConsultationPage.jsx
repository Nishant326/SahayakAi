import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  Mic, MicOff, Video, VideoOff, MonitorUp,
  PhoneOff, MessageSquare, Send, Star
} from 'lucide-react';
import api from '../api';
import socket from '../socket';

const ICE_SERVERS = {
  iceServers: [{ urls: 'stun:stun.l.google.com:19302' }],
};

export default function ConsultationPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const user = JSON.parse(localStorage.getItem('user') || '{}');

  const localVideoRef = useRef(null);
  const remoteVideoRef = useRef(null);
  const pcRef = useRef(null);
  const localStreamRef = useRef(null);
  const screenStreamRef = useRef(null);

  const [muted, setMuted] = useState(false);
  const [camOff, setCamOff] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [status, setStatus] = useState('Waiting for other participant...');
  const [chatOpen, setChatOpen] = useState(true);
  const [chatInput, setChatInput] = useState('');
  const [messages, setMessages] = useState([]);

  const [showFeedback, setShowFeedback] = useState(false);
  const [stars, setStars] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingFeedback, setSubmittingFeedback] = useState(false);

  useEffect(() => {
    let mounted = true;

    async function initCall() {
      const stream = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
      if (!mounted) return;

      localStreamRef.current = stream;
      if (localVideoRef.current) localVideoRef.current.srcObject = stream;

      const pc = new RTCPeerConnection(ICE_SERVERS);
      pcRef.current = pc;

      stream.getTracks().forEach((track) => pc.addTrack(track, stream));

      pc.ontrack = (event) => {
        if (remoteVideoRef.current) {
          remoteVideoRef.current.srcObject = event.streams[0];
        }
        setStatus('Connected');
      };

      pc.onicecandidate = (event) => {
        if (event.candidate) {
          socket.emit('webrtc:ice-candidate', { sessionId, candidate: event.candidate });
        }
      };

      socket.connect();
      socket.emit('call:join', { sessionId });

      socket.on('call:peer-joined', async () => {
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);
        socket.emit('webrtc:offer', { sessionId, offer });
      });

      socket.on('webrtc:offer', async ({ offer }) => {
        await pc.setRemoteDescription(new RTCSessionDescription(offer));
        const answer = await pc.createAnswer();
        await pc.setLocalDescription(answer);
        socket.emit('webrtc:answer', { sessionId, answer });
      });

      socket.on('webrtc:answer', async ({ answer }) => {
        await pc.setRemoteDescription(new RTCSessionDescription(answer));
      });

      socket.on('webrtc:ice-candidate', async ({ candidate }) => {
        try {
          await pc.addIceCandidate(new RTCIceCandidate(candidate));
        } catch (err) {
          console.error('ICE error:', err);
        }
      });

      socket.on('call:chat', (msg) => {
        setMessages((prev) => [...prev, msg]);
      });

      socket.on('call:end', () => cleanupAndExit(false));
    }

    initCall().catch(() => setStatus('Camera/Mic permission denied'));

    return () => {
      mounted = false;
      socket.off('call:peer-joined');
      socket.off('webrtc:offer');
      socket.off('webrtc:answer');
      socket.off('webrtc:ice-candidate');
      socket.off('call:chat');
      socket.off('call:end');
      localStreamRef.current?.getTracks().forEach((t) => t.stop());
      screenStreamRef.current?.getTracks().forEach((t) => t.stop());
      pcRef.current?.close();
    };
  }, [sessionId]);

  const toggleMute = () => {
    const audioTrack = localStreamRef.current?.getAudioTracks()[0];
    if (audioTrack) {
      audioTrack.enabled = !audioTrack.enabled;
      setMuted(!audioTrack.enabled);
    }
  };

  const toggleCamera = () => {
    const videoTrack = localStreamRef.current?.getVideoTracks()[0];
    if (videoTrack) {
      videoTrack.enabled = !videoTrack.enabled;
      setCamOff(!videoTrack.enabled);
    }
  };

  const toggleScreenShare = async () => {
    const sender = pcRef.current?.getSenders().find((s) => s.track?.kind === 'video');
    if (!sender) return;

    if (!sharing) {
      const screenStream = await navigator.mediaDevices.getDisplayMedia({ video: true });
      const screenTrack = screenStream.getVideoTracks()[0];
      screenStreamRef.current = screenStream;

      await sender.replaceTrack(screenTrack);
      if (localVideoRef.current) localVideoRef.current.srcObject = screenStream;
      setSharing(true);

      screenTrack.onended = () => stopScreenShare(sender);
    } else {
      await stopScreenShare(sender);
    }
  };

  const stopScreenShare = async (sender) => {
    const camTrack = localStreamRef.current?.getVideoTracks()[0];
    if (camTrack && sender) await sender.replaceTrack(camTrack);
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    if (localVideoRef.current) localVideoRef.current.srcObject = localStreamRef.current;
    setSharing(false);
  };

  const sendChat = (e) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    socket.emit('call:chat', {
      sessionId,
      senderName: user.name || 'User',
      text: chatInput.trim(),
    });
    setChatInput('');
  };

  const cleanupAndExit = async (notifyPeer = true) => {
    if (notifyPeer) {
      socket.emit('call:end', { sessionId });
      await api.patch(`/sessions/${sessionId}/end`).catch(() => {});
    }
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    pcRef.current?.close();

    if (user.role === 'student') {
      setShowFeedback(true);
    } else {
      navigate('/volunteer');
    }
  };

  const submitFeedback = async (e) => {
    e.preventDefault();
    setSubmittingFeedback(true);
    try {
      await api.post('/feedback', { sessionId, rating: stars, comment });
    } finally {
      setSubmittingFeedback(false);
      navigate('/student');
    }
  };

  return (
    <div className="min-h-screen bg-slate-950 text-white p-4 flex flex-col gap-4">
      <header className="max-w-7xl w-full mx-auto flex justify-between items-center bg-slate-900/80 border border-slate-800 px-5 py-3 rounded-2xl">
        <div>
          <h1 className="text-base font-bold">Sahayak AI • Live Consultation</h1>
          <p className="text-xs text-slate-400">Room: {sessionId}</p>
        </div>
        <span
          className={`text-xs font-semibold px-3 py-1 rounded-full ${
            status === 'Connected' ? 'bg-emerald-500/20 text-emerald-300' : 'bg-amber-500/20 text-amber-300'
          }`}
        >
          {status}
        </span>
      </header>

      <div className="max-w-7xl w-full mx-auto flex-1 grid grid-cols-1 lg:grid-cols-4 gap-4 min-h-[420px]">
        <div className={`${chatOpen ? 'lg:col-span-3' : 'lg:col-span-4'} relative bg-slate-900 rounded-3xl overflow-hidden border border-slate-800`}>
          <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover min-h-[380px]" />
          <span className="absolute top-3 left-3 bg-black/60 text-xs px-3 py-1 rounded-full">
            Remote Participant
          </span>

          <div className="absolute bottom-3 right-3 w-44 sm:w-56 aspect-video bg-slate-800 rounded-2xl overflow-hidden border-2 border-slate-700 shadow-2xl">
            <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
            <span className="absolute bottom-1.5 left-2 bg-black/60 text-[10px] px-2 py-0.5 rounded-full">
              You ({user.name})
            </span>
          </div>
        </div>

        {chatOpen && (
          <aside className="bg-slate-900 border border-slate-800 rounded-3xl p-4 flex flex-col justify-between h-full max-h-[540px]">
            <h2 className="text-sm font-bold text-slate-200 pb-2 border-b border-slate-800">In-Call Chat</h2>

            <div className="flex-1 overflow-y-auto space-y-2 py-3 pr-1">
              {messages.length === 0 ? (
                <p className="text-xs text-slate-500 italic">Share links or form notes here during the call...</p>
              ) : (
                messages.map((m, i) => (
                  <div key={i} className="bg-slate-800 rounded-xl px-3 py-2 text-xs">
                    <div className="flex justify-between text-[10px] text-slate-400 mb-0.5">
                      <span className="font-semibold text-amber-300">{m.senderName}</span>
                      <span>{m.time}</span>
                    </div>
                    <p className="text-slate-100 break-words">{m.text}</p>
                  </div>
                ))
              )}
            </div>

            <form onSubmit={sendChat} className="flex gap-2 pt-2 border-t border-slate-800">
              <input
                type="text"
                placeholder="Type a message..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                className="flex-1 bg-slate-800 border border-slate-700 rounded-full px-3.5 py-2 text-xs text-white focus:outline-none focus:border-orange-500"
              />
              <button type="submit" className="bg-orange-600 hover:bg-orange-500 p-2 rounded-full cursor-pointer">
                <Send className="w-4 h-4" />
              </button>
            </form>
          </aside>
        )}
      </div>

      <div className="flex flex-wrap justify-center gap-3 pb-2">
        <button onClick={toggleMute} className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer">
          {muted ? <MicOff className="w-4 h-4 text-red-400" /> : <Mic className="w-4 h-4" />}
          {muted ? 'Unmute' : 'Mute'}
        </button>
        <button onClick={toggleCamera} className="flex items-center gap-2 px-4 py-2.5 rounded-full bg-slate-800 hover:bg-slate-700 text-xs font-semibold cursor-pointer">
          {camOff ? <VideoOff className="w-4 h-4 text-red-400" /> : <Video className="w-4 h-4" />}
          {camOff ? 'Start Video' : 'Stop Video'}
        </button>
        <button
          onClick={toggleScreenShare}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold cursor-pointer ${
            sharing ? 'bg-orange-600' : 'bg-slate-800 hover:bg-slate-700'
          }`}
        >
          <MonitorUp className="w-4 h-4" />
          {sharing ? 'Stop Share' : 'Share Screen'}
        </button>
        <button
          onClick={() => setChatOpen(!chatOpen)}
          className={`flex items-center gap-2 px-4 py-2.5 rounded-full text-xs font-semibold cursor-pointer ${
            chatOpen ? 'bg-slate-700' : 'bg-slate-800 hover:bg-slate-700'
          }`}
        >
          <MessageSquare className="w-4 h-4" /> Chat
        </button>
        <button onClick={() => cleanupAndExit(true)} className="flex items-center gap-2 px-5 py-2.5 rounded-full bg-red-600 hover:bg-red-700 text-xs font-bold cursor-pointer">
          <PhoneOff className="w-4 h-4" /> End Call
        </button>
      </div>

      {showFeedback && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={submitFeedback}
            className="bg-white text-slate-900 max-w-md w-full rounded-3xl p-6 space-y-4 shadow-2xl"
          >
            <h2 className="text-xl font-extrabold">Rate Your Consultation</h2>
            <p className="text-xs text-slate-500">
              Your feedback helps other students choose the right volunteer.
            </p>

            <div className="flex items-center gap-2 py-1">
              {[1, 2, 3, 4, 5].map((num) => (
                <button
                  key={num}
                  type="button"
                  onClick={() => setStars(num)}
                  className="cursor-pointer transition transform hover:scale-110"
                >
                  <Star
                    className={`w-8 h-8 ${
                      num <= stars ? 'fill-amber-400 text-amber-500' : 'text-slate-300'
                    }`}
                  />
                </button>
              ))}
              <span className="ml-2 text-sm font-bold text-slate-700">{stars} / 5</span>
            </div>

            <textarea
              rows={3}
              placeholder="Write a short comment about your experience (optional)..."
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              className="w-full border border-slate-300 rounded-2xl p-3 text-sm focus:outline-none focus:ring-2 focus:ring-orange-500"
            />

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => navigate('/student')}
                className="flex-1 border border-slate-300 text-slate-600 font-semibold py-2.5 rounded-full text-sm cursor-pointer"
              >
                Skip
              </button>
              <button
                type="submit"
                disabled={submittingFeedback}
                className="flex-1 bg-orange-600 hover:bg-orange-700 text-white font-bold py-2.5 rounded-full text-sm cursor-pointer"
              >
                {submittingFeedback ? 'Submitting...' : 'Submit Feedback'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}