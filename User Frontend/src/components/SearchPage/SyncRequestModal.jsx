import { useState } from 'react';
import { X, Send, Loader2 } from 'lucide-react';
// import {
//   Dialog,
//   DialogContent,
//   DialogHeader,
//   DialogTitle,
// } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
// import { showSuccess } from '../../utils/toast';

const SyncRequestModal = ({ onClose, profileName, onSuccess }) => {
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const handleSend = () => {
    if (!message.trim()) return;
    
    setIsSending(true);
    // Simulate API call
    setTimeout(() => {
      // showSuccess(`Sync request sent to ${profileName}`);
      setIsSending(false);
      setMessage('');
      if (onSuccess) onSuccess();
    }, 1000);
  };

  return (
    // <Dialog open={isOpen} onOpenChange={onClose}>
      // <DialogContent className="max-w-md bg-[#FDFBF7] rounded-[32px] p-0 overflow-hidden border-none shadow-2xl">
        <div className="p-8">
          {/* <DialogHeader className="mb-6 relative"> */}
            {/* <DialogTitle className="text-2xl font-bold text-[#A0522D] text-left">
              Request Sync
            </DialogTitle> */}
            <p className="text-sm text-[#A0522D] opacity-60 mt-2 text-left leading-relaxed">
              Tell <span className="font-bold text-[#E35336]">{profileName}</span> why you'd like to connect and what you hope to learn or share.
            </p>
            <button 
              onClick={onClose}
              className="absolute -top-2 -right-2 p-2 text-[#A0522D] opacity-40 hover:opacity-100 transition-all"
            >
              <X size={20} />
            </button>
          {/* </DialogHeader> */}

          <div className="space-y-4">
            <div className="space-y-2">
              <label className="text-[10px] font-bold text-[#A0522D] opacity-40 uppercase tracking-[0.2em] ml-1">
                Your Message
              </label>
              <textarea
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Hi! I'm interested in your career path..."
                className="w-full h-40 p-5 bg-white border-2 border-[#F4A460] border-opacity-20 rounded-2xl outline-none focus:border-[#E35336] transition-all text-[#A0522D] font-medium placeholder:text-[#A0522D]/20 resize-none"
              />
            </div>
            <p className="text-[10px] text-[#A0522D] opacity-40 italic text-center">
              Connections are more likely to accept requests with clear goals and a professional tone.
            </p>
          </div>

          <div className="flex gap-3 mt-8">
            <Button 
              variant="outline" 
              onClick={onClose}
              className="flex-1 h-12 rounded-xl border-[#F4A460] border-opacity-20 text-[#A0522D] font-bold hover:bg-[#F5F5DC]"
            >
              Cancel
            </Button>
            <Button 
              onClick={handleSend}
              disabled={isSending || !message.trim()}
              className="flex-1 h-12 rounded-xl bg-[#E35336] hover:bg-[#A0522D] text-white font-bold shadow-lg shadow-[#E35336]/20 disabled:opacity-50"
            >
              {isSending ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <span className="flex items-center gap-2">
                  <Send size={16} />
                  Send Request
                </span>
              )}
            </Button>
          </div>
        </div>
      // </DialogContent>
    // </Dialog>
  );
};

export default SyncRequestModal;