import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

interface Props {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess: () => void;
}

const AddCandidateDialog = ({ open, onOpenChange, onSuccess }: Props) => {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [role, setRole] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    setLoading(true);
    const { error } = await supabase.from("candidates").insert({ name, email: email || null, phone: phone || null, role: role || null });
    setLoading(false);
    if (error) {
      toast.error("Failed to add candidate");
    } else {
      toast.success("Candidate added");
      setName(""); setEmail(""); setPhone(""); setRole("");
      onOpenChange(false);
      onSuccess();
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle className="font-display">Add Candidate</DialogTitle>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div><Label>Name *</Label><Input value={name} onChange={e => setName(e.target.value)} required /></div>
          <div><Label>Email</Label><Input type="email" value={email} onChange={e => setEmail(e.target.value)} /></div>
          <div><Label>Phone</Label><Input value={phone} onChange={e => setPhone(e.target.value)} /></div>
          <div><Label>Role</Label><Input value={role} onChange={e => setRole(e.target.value)} /></div>
          <Button type="submit" disabled={loading} className="w-full">{loading ? "Adding..." : "Add Candidate"}</Button>
        </form>
      </DialogContent>
    </Dialog>
  );
};

export default AddCandidateDialog;
