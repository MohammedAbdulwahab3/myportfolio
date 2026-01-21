import { useEffect, useState } from "react";
import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Trash2, Eye, Archive } from "lucide-react";

interface Contact {
  id: string;
  name: string;
  email: string;
  message: string;
  status: string;
  created_at: string;
}

const ContactsManagement = () => {
  const [contacts, setContacts] = useState<Contact[]>([]);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchContacts = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("contacts")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) {
      toast({
        title: "Error",
        description: "Failed to load contacts",
        variant: "destructive",
      });
    } else {
      setContacts(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchContacts();
  }, []);

  const updateStatus = async (id: string, status: string) => {
    const { error } = await supabase
      .from("contacts")
      .update({ status })
      .eq("id", id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to update status",
        variant: "destructive",
      });
    } else {
      fetchContacts();
      toast({
        title: "Success",
        description: "Contact status updated",
      });
    }
  };

  const deleteContact = async (id: string) => {
    const { error } = await supabase.from("contacts").delete().eq("id", id);

    if (error) {
      toast({
        title: "Error",
        description: "Failed to delete contact",
        variant: "destructive",
      });
    } else {
      fetchContacts();
      toast({
        title: "Success",
        description: "Contact deleted",
      });
    }
  };

  if (loading) {
    return <div className="text-center py-12">Loading contacts...</div>;
  }

  return (
    <div className="space-y-4">
      {contacts.length === 0 ? (
        <Card className="glass p-12 text-center">
          <p className="text-muted-foreground">No contacts yet</p>
        </Card>
      ) : (
        contacts.map((contact) => (
          <Card key={contact.id} className="glass p-6">
            <div className="flex justify-between items-start mb-4">
              <div>
                <h3 className="text-xl font-semibold">{contact.name}</h3>
                <p className="text-muted-foreground">{contact.email}</p>
                <p className="text-sm text-muted-foreground mt-1">
                  {new Date(contact.created_at).toLocaleDateString()}
                </p>
              </div>
              <Badge
                variant={
                  contact.status === "unread"
                    ? "default"
                    : contact.status === "read"
                    ? "secondary"
                    : "outline"
                }
              >
                {contact.status}
              </Badge>
            </div>
            <p className="text-foreground mb-4 whitespace-pre-wrap">{contact.message}</p>
            <div className="flex gap-2">
              {contact.status === "unread" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => updateStatus(contact.id, "read")}
                >
                  <Eye className="mr-2 h-4 w-4" />
                  Mark as Read
                </Button>
              )}
              {contact.status === "read" && (
                <Button
                  size="sm"
                  variant="outline"
                  onClick={() => updateStatus(contact.id, "archived")}
                >
                  <Archive className="mr-2 h-4 w-4" />
                  Archive
                </Button>
              )}
              <Button
                size="sm"
                variant="destructive"
                onClick={() => deleteContact(contact.id)}
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Delete
              </Button>
            </div>
          </Card>
        ))
      )}
    </div>
  );
};

export default ContactsManagement;
