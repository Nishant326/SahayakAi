import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { Mic, MicOff, Video, VideoOff, MonitorUp, PhoneOff } from 'lucide-react';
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
  const [status, setStatus] = useState('Connecting...');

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

      // First peer in the room creates the offer when the second peer arrives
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

      socket.on('call:end', () => cleanupAndExit(false));
    }

    initCall().catch((err) => {
      console.error('Media error:', err);
      setStatus('Camera/Mic permission denied');
    });

    return () => {
      mounted = false;
      socket.off('call:peer-joined');
      socket.off('webrtc:offer');
      socket.off('webrtc:answer');
      socket.off('webrtc:ice-candidate');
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

  const cleanupAndExit = async (notifyPeer = true) => {
    if (notifyPeer) {
      socket.emit('call:end', { sessionId });
      await api.patch(`/sessions/${sessionId}/end`).catch(() => {});
    }
    localStreamRef.current?.getTracks().forEach((t) => t.stop());
    screenStreamRef.current?.getTracks().forEach((t) => t.stop());
    pcRef.current?.close();
    navigate(user.role === 'volunteer' ? '/volunteer' : '/student');
  };

  return (
    <div className="min-h-screen bg-slate-900 text-white p-4 flex flex-col justify-between">
      <div className="max-w-5xl w-full mx-auto flex justify-between items-center pb-3">
        <div>
          <h1 className="text-lg font-bold">Live Consultation</h1>
          <p className="text-xs text-slate-400">Session: {sessionId} • {status}</p>
        </div>
      </div>

      <div className="max-w-5xl w-full mx-auto grid grid-cols-1 md:grid-cols-2 gap-4 flex-1 items-center">
        <div className="bg-slate-800 rounded-xl overflow-hidden aspect-video relative">
          <video ref={localVideoRef} autoPlay playsInline muted className="w-full h-full object-cover" />
          <span className="absolute bottom-2 left-2 bg-black/60 text-xs px-2 py-1 rounded">You ({user.name})</span>
        </div>

        <div className="bg-slate-800 rounded-xl overflow-hidden aspect-video relative">
          <video ref={remoteVideoRef} autoPlay playsInline className="w-full h-full object-cover" />
          <span className="absolute bottom-2 left-2 bg-black/60 text-xs px-2 py-1 rounded">Remote Participant</span>
        </div>
      </div>

      <div className="flex justify-center gap-3 pt-4">
        <button onClick={toggleMute} className="p-3 rounded-full bg-slate-700 hover:bg-slate-600 cursor-pointer">
          {muted ? <MicOff className="w-5 h-5 text-red-400" /> : <Mic className="w-5 h-5" />}
        </button>
        <button onClick={toggleCamera} className="p-3 rounded-full bg-slate-700 hover:bg-slate-600 cursor-pointer">
          {camOff ? <VideoOff className="w-5 h-5 text-red-400" /> : <Video className="w-5 h-5" />}
        </button>
        <button
          onClick={toggleScreenShare}
          className={`p-3 rounded-full cursor-pointer ${sharing ? 'bg-blue-600' : 'bg-slate-700 hover:bg-slate-600'}`}
          title="Share Screen"
        >
          <MonitorUp className="w-5 h-5" />
        </button>
        <button onClick={() => cleanupAndExit(true)} className="p-3 rounded-full bg-red-600 hover:bg-red-700 cursor-pointer">
          <PhoneOff className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}