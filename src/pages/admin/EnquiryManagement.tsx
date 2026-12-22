import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { Eye, Mail, Phone, Calendar, Filter } from "lucide-react";
import AdminLayout from "@/components/admin/AdminLayout";

interface Enquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  message: string;
  product_name: string;
  product_price: string;
  product_weight: string;
  product_features: string[];
  status: 'new' | 'in_progress' | 'completed' | 'cancelled';
  notes: string;
  created_at: string;
  updated_at: string;
}

const EnquiryManagement = () => {
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedEnquiry, setSelectedEnquiry] = useState<Enquiry | null>(null);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [notes, setNotes] = useState("");
  const { toast } = useToast();

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const fetchEnquiries = async () => {
    try {
      let query = supabase
        .from('enquiries')
        .select('*')
        .order('created_at', { ascending: false });

      if (statusFilter !== 'all') {
        query = query.eq('status', statusFilter);
      }

      const { data, error } = await query;

      if (error) throw error;
      setEnquiries((data || []) as Enquiry[]);
    } catch (error) {
      console.error('Error fetching enquiries:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to fetch enquiries",
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEnquiries();
  }, [statusFilter]);

  const updateEnquiryStatus = async (enquiryId: string, status: string) => {
    try {
      const { error } = await supabase
        .from('enquiries')
        .update({ status, updated_at: new Date().toISOString() })
        .eq('id', enquiryId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Enquiry status updated successfully",
      });
      fetchEnquiries();
    } catch (error) {
      console.error('Error updating enquiry status:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update enquiry status",
      });
    }
  };

  const updateEnquiryNotes = async (enquiryId: string, notes: string) => {
    try {
      const { error } = await supabase
        .from('enquiries')
        .update({ notes })
        .eq('id', enquiryId);

      if (error) throw error;

      toast({
        title: "Success",
        description: "Notes updated successfully",
      });
      fetchEnquiries();
    } catch (error) {
      console.error('Error updating notes:', error);
      toast({
        variant: "destructive",
        title: "Error",
        description: "Failed to update notes",
      });
    }
  };

  const handleViewDetails = (enquiry: Enquiry) => {
    setSelectedEnquiry(enquiry);
    setNotes(enquiry.notes || "");
    setDetailsOpen(true);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'new': return 'bg-blue-100 text-blue-800';
      case 'in_progress': return 'bg-yellow-100 text-yellow-800';
      case 'completed': return 'bg-green-100 text-green-800';
      case 'cancelled': return 'bg-red-100 text-red-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const getEnquiryStats = () => {
    const total = enquiries.length;
    const newEnquiries = enquiries.filter(e => e.status === 'new').length;
    const inProgress = enquiries.filter(e => e.status === 'in_progress').length;
    const completed = enquiries.filter(e => e.status === 'completed').length;
    
    return { total, newEnquiries, inProgress, completed };
  };

  const stats = getEnquiryStats();

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-display font-bold">Enquiry Management</h1>
          <p className="text-muted-foreground">Manage customer enquiries and follow-ups</p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold">{stats.total}</div>
              <div className="text-sm text-muted-foreground">Total Enquiries</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-blue-600">{stats.newEnquiries}</div>
              <div className="text-sm text-muted-foreground">New</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-yellow-600">{stats.inProgress}</div>
              <div className="text-sm text-muted-foreground">In Progress</div>
            </CardContent>
          </Card>
          <Card>
            <CardContent className="p-4">
              <div className="text-2xl font-bold text-green-600">{stats.completed}</div>
              <div className="text-sm text-muted-foreground">Completed</div>
            </CardContent>
          </Card>
        </div>

        {/* Filter */}
        <div className="flex items-center space-x-4">
          <Filter className="h-4 w-4" />
          <Select value={statusFilter} onValueChange={setStatusFilter}>
            <SelectTrigger className="w-48">
              <SelectValue placeholder="Filter by status" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Enquiries</SelectItem>
              <SelectItem value="new">New</SelectItem>
              <SelectItem value="in_progress">In Progress</SelectItem>
              <SelectItem value="completed">Completed</SelectItem>
              <SelectItem value="cancelled">Cancelled</SelectItem>
            </SelectContent>
          </Select>
        </div>

        {/* Enquiries List */}
        <div className="grid gap-4">
          {loading ? (
            <div className="text-center py-8">Loading enquiries...</div>
          ) : enquiries.length === 0 ? (
            <Card>
              <CardContent className="text-center py-8">
                <p className="text-muted-foreground">No enquiries found.</p>
              </CardContent>
            </Card>
          ) : (
            enquiries.map((enquiry) => (
              <Card key={enquiry.id}>
                <CardContent className="p-6">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center space-x-4 mb-2">
                        <h3 className="font-semibold text-lg">{enquiry.name}</h3>
                        <Badge className={getStatusColor(enquiry.status)}>
                          {enquiry.status.replace('_', ' ').toUpperCase()}
                        </Badge>
                      </div>
                      
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
                        <div className="flex items-center space-x-2">
                          <Mail className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{enquiry.email}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Phone className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{enquiry.phone}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <Calendar className="h-4 w-4 text-muted-foreground" />
                          <span className="text-sm">{formatDate(enquiry.created_at)}</span>
                        </div>
                        {enquiry.product_name && (
                          <div className="text-sm">
                            <span className="font-medium">Product:</span> {enquiry.product_name}
                          </div>
                        )}
                      </div>

                      {enquiry.message && (
                        <div className="text-sm text-muted-foreground mb-4">
                          <span className="font-medium">Message:</span> {enquiry.message}
                        </div>
                      )}

                      <div className="flex items-center space-x-4">
                        <Select
                          value={enquiry.status}
                          onValueChange={(value) => updateEnquiryStatus(enquiry.id, value)}
                        >
                          <SelectTrigger className="w-32">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="new">New</SelectItem>
                            <SelectItem value="in_progress">In Progress</SelectItem>
                            <SelectItem value="completed">Completed</SelectItem>
                            <SelectItem value="cancelled">Cancelled</SelectItem>
                          </SelectContent>
                        </Select>
                        
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleViewDetails(enquiry)}
                        >
                          <Eye className="h-4 w-4 mr-2" />
                          View Details
                        </Button>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>

        {/* Enquiry Details Modal */}
        <Dialog open={detailsOpen} onOpenChange={setDetailsOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Enquiry Details</DialogTitle>
            </DialogHeader>
            {selectedEnquiry && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="text-sm font-medium">Customer Name</label>
                    <p className="text-sm">{selectedEnquiry.name}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Email</label>
                    <p className="text-sm">{selectedEnquiry.email}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Phone</label>
                    <p className="text-sm">{selectedEnquiry.phone}</p>
                  </div>
                  <div>
                    <label className="text-sm font-medium">Status</label>
                    <Badge className={getStatusColor(selectedEnquiry.status)}>
                      {selectedEnquiry.status.replace('_', ' ').toUpperCase()}
                    </Badge>
                  </div>
                </div>

                {selectedEnquiry.product_name && (
                  <div>
                    <label className="text-sm font-medium">Product Details</label>
                    <div className="bg-gray-50 p-3 rounded-lg">
                      <p><strong>Product:</strong> {selectedEnquiry.product_name}</p>
                      {selectedEnquiry.product_price && (
                        <p><strong>Price:</strong> {selectedEnquiry.product_price}</p>
                      )}
                      {selectedEnquiry.product_weight && (
                        <p><strong>Weight:</strong> {selectedEnquiry.product_weight}</p>
                      )}
                      {selectedEnquiry.product_features?.length > 0 && (
                        <p><strong>Features:</strong> {selectedEnquiry.product_features.join(', ')}</p>
                      )}
                    </div>
                  </div>
                )}

                {selectedEnquiry.message && (
                  <div>
                    <label className="text-sm font-medium">Customer Message</label>
                    <p className="text-sm bg-gray-50 p-3 rounded-lg">{selectedEnquiry.message}</p>
                  </div>
                )}

                <div>
                  <label className="text-sm font-medium">Internal Notes</label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Add internal notes about this enquiry..."
                    rows={3}
                  />
                  <Button
                    className="mt-2"
                    onClick={() => updateEnquiryNotes(selectedEnquiry.id, notes)}
                  >
                    Save Notes
                  </Button>
                </div>

                <div className="text-sm text-muted-foreground">
                  <p>Created: {formatDate(selectedEnquiry.created_at)}</p>
                  <p>Last Updated: {formatDate(selectedEnquiry.updated_at)}</p>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>
      </div>
    </AdminLayout>
  );
};

export default EnquiryManagement;