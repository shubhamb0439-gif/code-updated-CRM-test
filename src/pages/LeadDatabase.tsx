import { useEffect, useState } from 'react';
import { supabase, Lead } from '../lib/supabase';
import AdminLayout from '../components/AdminLayout';
import { Eye, Plus, Filter, Search, Trash2, X, Edit3, EyeOff } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { USA_STATES } from '../lib/constants';
import { formatDateToDDMMYY } from '../lib/dateUtils';

const SERVICES = [
  'Medical Scribing',
  'Precharting',
  'Billing and Coding',
  'Medical Assistance',
  'Call Operator',
  'Drug Assist'
];

const SOURCES = ['LinkedIn', 'WhatsApp', 'Call', 'Email', 'Referral'];

export default function LeadDatabase() {
  const [leads, setLeads] = useState<Lead[]>([]);
  const [filteredLeads, setFilteredLeads] = useState<Lead[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showAddModal, setShowAddModal] = useState(false);
  const navigate = useNavigate();

  useEffect(() => {
    fetchLeads();

    const subscription = supabase
      .channel('leads_changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'leads' }, () => {
        fetchLeads();
      })
      .subscribe();

    return () => {
      subscription.unsubscribe();
    };
  }, []);

  useEffect(() => {
    filterLeads();
  }, [leads, searchTerm, statusFilter]);

  const fetchLeads = async () => {
    try {
      const { data, error } = await supabase
        .from('leads')
        .select('*')
        .order('created_at', { ascending: false});

      if (error) throw error;
      setLeads(data || []);
    } catch (error) {
      console.error('Error fetching leads:', error);
    } finally {
      setLoading(false);
    }
  };

  const filterLeads = () => {
    let filtered = [...leads];

    if (searchTerm) {
      filtered = filtered.filter(
        (lead) =>
          lead.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          lead.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          lead.phone?.includes(searchTerm)
      );
    }

    if (statusFilter !== 'All') {
      filtered = filtered.filter((lead) => lead.status === statusFilter);
    }

    console.log('Filter applied:', {
      totalLeads: leads.length,
      filteredLeads: filtered.length,
      statusFilter,
      searchTerm,
      availableStatuses: [...new Set(leads.map(l => l.status))]
    });

    setFilteredLeads(filtered);
  };

  const deleteLead = async (id: string, name: string) => {
    if (!confirm(`Are you sure you want to delete ${name}?`)) return;

    try {
      const { error } = await supabase
        .from('leads')
        .delete()
        .eq('id', id);

      if (error) throw error;
      fetchLeads();
    } catch (error) {
      console.error('Error deleting lead:', error);
      alert('Failed to delete lead');
    }
  };

  const getStatusColor = (status: string) => {
    const colors: Record<string, string> = {
      'New': 'bg-blue-100 text-blue-700',
      'Contacted': 'bg-yellow-100 text-yellow-700',
      'Qualified Prospect': 'bg-green-100 text-green-700',
      'Contract Sent': 'bg-purple-100 text-purple-700',
      'Confirmed Client': 'bg-emerald-100 text-emerald-700',
      'Closed': 'bg-slate-100 text-slate-700'
    };
    return colors[status] || 'bg-slate-100 text-slate-700';
  };

  if (loading) {
    return (
      <AdminLayout>
        <div className="flex items-center justify-center h-64">
          <div className="text-slate-600">Loading leads...</div>
        </div>
      </AdminLayout>
    );
  }

  return (
    <AdminLayout>
      <div className="space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-slate-800 mb-2">{leads.length} leads</h1>
            <p className="text-slate-600">View and manage all leads</p>
          </div>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center space-x-2 bg-gradient-to-r from-[#531B93] to-[#2563EB] text-white px-4 py-2 rounded-lg hover:from-[#3d1470] hover:to-[#1d4ed8] transition-all shadow-md"
          >
            <Plus className="w-5 h-5" />
            <span>Add New Lead</span>
          </button>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-slate-200 p-6">
          <div className="flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4 mb-6">
            <div className="flex-1 relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search by name, email, or phone..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#531B93]"
              />
            </div>

            <div className="flex items-center space-x-2">
              <Filter className="w-5 h-5 text-slate-400" />
              <select
                value={statusFilter}
                onChange={(e) => setStatusFilter(e.target.value)}
                className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#531B93]"
              >
                <option value="All">All Status</option>
                <option value="New">New</option>
                <option value="Contacted">Contacted</option>
                <option value="Qualified Prospect">Qualified Prospect</option>
                <option value="Contract Sent">Contract Sent</option>
                <option value="Confirmed Client">Confirmed Client</option>
                <option value="Closed">Closed</option>
              </select>
            </div>
          </div>

          <div className="overflow-auto">
            <table className="w-full min-w-max border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200">
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-600 uppercase tracking-wider whitespace-nowrap">Name</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-600 uppercase tracking-wider whitespace-nowrap">Email</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-600 uppercase tracking-wider whitespace-nowrap">Phone</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-600 uppercase tracking-wider whitespace-nowrap">Facility</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-600 uppercase tracking-wider whitespace-nowrap">State</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-600 uppercase tracking-wider whitespace-nowrap">Source</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-600 uppercase tracking-wider whitespace-nowrap">Product/Service</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-600 uppercase tracking-wider whitespace-nowrap">Score</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-600 uppercase tracking-wider whitespace-nowrap">Stage</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-600 uppercase tracking-wider whitespace-nowrap">$ Value/Year</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-600 uppercase tracking-wider whitespace-nowrap">Date Contacted</th>
                  <th className="text-left py-3 px-4 text-xs font-medium text-slate-600 uppercase tracking-wider whitespace-nowrap">Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredLeads.map((lead, index) => (
                  <tr key={lead.id} className={`border-b border-slate-200 ${index % 2 === 0 ? 'bg-white' : 'bg-slate-50'} hover:bg-slate-100 transition-colors`}>
                    <td className="py-4 px-4 text-sm text-slate-900 font-semibold whitespace-nowrap">{lead.name}</td>
                    <td className="py-4 px-4 text-sm text-slate-800 whitespace-nowrap">{lead.email}</td>
                    <td className="py-4 px-4 text-sm text-slate-800 whitespace-nowrap">{lead.phone}</td>
                    <td className="py-4 px-4 text-sm text-slate-800 whitespace-nowrap">{lead.facility}</td>
                    <td className="py-4 px-4 text-sm text-slate-800 whitespace-nowrap">{lead.state}</td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${
                        lead.source === 'Assessment' ? 'bg-purple-100 text-purple-700' :
                        lead.source === 'Consultancy' ? 'bg-pink-100 text-pink-700' :
                        'bg-blue-100 text-blue-700'
                      }`}>
                        {lead.source}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600 whitespace-nowrap">{lead.product_service}</td>
                    <td className="py-4 px-4 text-sm text-slate-700 font-semibold whitespace-nowrap">
                      {lead.score ? lead.score : '-'}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <span className={`inline-block px-2 py-1 rounded text-xs font-medium ${getStatusColor(lead.status)}`}>
                        {lead.status}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-700 font-medium whitespace-nowrap">
                      {lead.value_per_annum ? (
                        <span className="text-green-600">${lead.value_per_annum.toLocaleString()}</span>
                      ) : (
                        <span className="text-slate-400">-</span>
                      )}
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-600 whitespace-nowrap">
                      {formatDateToDDMMYY(lead.created_at)}
                    </td>
                    <td className="py-4 px-4 whitespace-nowrap">
                      <div className="flex items-center space-x-3">
                        <button
                          onClick={() => navigate(`/admin/leads/${lead.id}`)}
                          className="text-[#2563EB] hover:text-[#1d4ed8] transition-colors text-sm font-medium"
                        >
                          View
                        </button>
                        <button
                          onClick={() => deleteLead(lead.id, lead.name)}
                          className="text-red-600 hover:text-red-700 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {filteredLeads.length === 0 && (
              <div className="text-center py-12 text-slate-600">
                No leads found matching your criteria.
              </div>
            )}
          </div>
        </div>
      </div>

      {showAddModal && (
        <AddLeadModal
          onClose={() => setShowAddModal(false)}
          onSuccess={() => {
            setShowAddModal(false);
            fetchLeads();
          }}
        />
      )}
    </AdminLayout>
  );
}

function AddLeadModal({ onClose, onSuccess }: { onClose: () => void; onSuccess: () => void }) {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    facility: '',
    state: '',
    source: ''
  });
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [selectedInnovation, setSelectedInnovation] = useState<string>('');
  const [services, setServices] = useState<Array<{ id: string; name: string }>>([]);
  const [innovationProducts, setInnovationProducts] = useState<Array<{ id: string; name: string }>>([]);
  const [loading, setLoading] = useState(false);
  const [showAddService, setShowAddService] = useState(false);
  const [newServiceName, setNewServiceName] = useState('');
  const [showManageServices, setShowManageServices] = useState(false);
  const [allServices, setAllServices] = useState<Array<{ id: string; name: string; is_active: boolean }>>([]);
  const [showAddInnovation, setShowAddInnovation] = useState(false);
  const [newInnovationName, setNewInnovationName] = useState('');
  const [showManageInnovation, setShowManageInnovation] = useState(false);
  const [allInnovation, setAllInnovation] = useState<Array<{ id: string; name: string; is_active: boolean }>>([]);

  useEffect(() => {
    fetchServices();
    fetchInnovationProducts();
    if (showManageServices) {
      fetchAllServices();
    }
    if (showManageInnovation) {
      fetchAllInnovation();
    }
  }, [showManageServices, showManageInnovation]);

  const fetchAllServices = async () => {
    try {
      const { data, error } = await supabase
        .from('products_services')
        .select('id, name, is_active')
        .order('name');

      if (error) throw error;
      setAllServices(data || []);
    } catch (error) {
      console.error('Error fetching all services:', error);
    }
  };

  const fetchServices = async () => {
    try {
      const { data, error } = await supabase
        .from('products_services')
        .select('id, name')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setServices(data || []);
    } catch (error) {
      console.error('Error fetching services:', error);
    }
  };

  const fetchInnovationProducts = async () => {
    try {
      const { data, error } = await supabase
        .from('products_and_innovation')
        .select('id, name')
        .eq('is_active', true)
        .order('name');

      if (error) throw error;
      setInnovationProducts(data || []);
    } catch (error) {
      console.error('Error fetching innovation products:', error);
    }
  };

  const fetchAllInnovation = async () => {
    try {
      const { data, error} = await supabase
        .from('products_and_innovation')
        .select('id, name, is_active')
        .order('name');

      if (error) throw error;
      setAllInnovation(data || []);
    } catch (error) {
      console.error('Error fetching all innovation products:', error);
    }
  };

  const addNewService = async () => {
    if (!newServiceName.trim()) return;

    try {
      const { error } = await supabase
        .from('products_services')
        .insert({ name: newServiceName.trim() });

      if (error) throw error;

      await fetchServices();
      setNewServiceName('');
      setShowAddService(false);
    } catch (error) {
      console.error('Error adding service:', error);
      alert('Failed to add service. It may already exist.');
    }
  };

  const addNewInnovation = async () => {
    if (!newInnovationName.trim()) return;

    try {
      const { error } = await supabase
        .from('products_and_innovation')
        .insert({ name: newInnovationName.trim() });

      if (error) throw error;

      await fetchInnovationProducts();
      setNewInnovationName('');
      setShowAddInnovation(false);
    } catch (error) {
      console.error('Error adding innovation product:', error);
      alert('Failed to add innovation product. It may already exist.');
    }
  };

  const toggleServiceVisibility = async (serviceId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('products_services')
        .update({ is_active: !currentStatus })
        .eq('id', serviceId);

      if (error) throw error;

      await fetchAllServices();
      await fetchServices();
    } catch (error) {
      console.error('Error toggling service visibility:', error);
      alert('Failed to update service visibility.');
    }
  };

  const toggleInnovationVisibility = async (innovationId: string, currentStatus: boolean) => {
    try {
      const { error } = await supabase
        .from('products_and_innovation')
        .update({ is_active: !currentStatus })
        .eq('id', innovationId);

      if (error) throw error;

      await fetchAllInnovation();
      await fetchInnovationProducts();
    } catch (error) {
      console.error('Error toggling innovation visibility:', error);
      alert('Failed to update innovation visibility.');
    }
  };

  const handleServiceToggle = (service: string) => {
    setSelectedServices(prev =>
      prev.includes(service)
        ? prev.filter(s => s !== service)
        : [...prev, service]
    );
  };


  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (selectedServices.length === 0 && !selectedInnovation) {
      alert('Please select at least one service or innovation product');
      return;
    }

    setLoading(true);

    try {
      const allProducts = [...selectedServices];
      if (selectedInnovation) {
        allProducts.push(selectedInnovation);
      }

      const { error } = await supabase
        .from('leads')
        .insert({
          ...formData,
          product_service: allProducts.join(', '),
          selected_services: allProducts,
          status: 'New'
        });

      if (error) throw error;
      onSuccess();
    } catch (error) {
      console.error('Error adding lead:', error);
      alert('Failed to add lead. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto p-8 relative">
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
        >
          <X className="w-6 h-6" />
        </button>

        <h2 className="text-2xl font-bold text-slate-800 mb-6">Add New Lead</h2>
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Full Name *</label>
              <input
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#531B93]"
                required
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Email *</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#531B93]"
                required
              />
            </div>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Phone</label>
            <input
              type="tel"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#531B93]"
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-700 mb-2">Facility *</label>
            <input
              type="text"
              value={formData.facility}
              onChange={(e) => setFormData({ ...formData, facility: e.target.value })}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#531B93]"
              required
            />
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">State</label>
              <select
                value={formData.state}
                onChange={(e) => setFormData({ ...formData, state: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#531B93]"
              >
                <option value="">Select state</option>
                {USA_STATES.map((state) => (
                  <option key={state} value={state}>
                    {state}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-2">Source *</label>
              <select
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#531B93]"
                required
              >
                <option value="">Select source</option>
                {SOURCES.map((source) => (
                  <option key={source} value={source}>
                    {source}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-slate-700">
                Products/Services *
              </label>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setShowManageServices(true)}
                  className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                  <span className="text-sm font-medium">Manage</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddService(true)}
                  className="flex items-center space-x-1 text-[#531B93] hover:text-[#3d1470] transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  <span className="text-sm font-medium">Add New</span>
                </button>
              </div>
            </div>

            {showAddService && (
              <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={newServiceName}
                    onChange={(e) => setNewServiceName(e.target.value)}
                    placeholder="Enter new service name"
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#531B93]"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addNewService())}
                  />
                  <button
                    type="button"
                    onClick={addNewService}
                    className="px-4 py-2 bg-[#531B93] text-white rounded-lg hover:bg-[#3d1470] transition-colors"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddService(false);
                      setNewServiceName('');
                    }}
                    className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <div className="space-y-3 bg-slate-50 rounded-lg p-4 max-h-64 overflow-y-auto">
              {services.map((service) => (
                <label
                  key={service.id}
                  className="flex items-center space-x-3 cursor-pointer"
                >
                  <input
                    type="checkbox"
                    checked={selectedServices.includes(service.name)}
                    onChange={() => handleServiceToggle(service.name)}
                    className="w-5 h-5 text-[#531B93] rounded"
                  />
                  <span className="text-slate-700 font-medium">{service.name}</span>
                </label>
              ))}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="block text-sm font-medium text-slate-700">
                Products & Innovation
              </label>
              <div className="flex items-center space-x-2">
                <button
                  type="button"
                  onClick={() => setShowManageInnovation(true)}
                  className="flex items-center space-x-1 text-blue-600 hover:text-blue-700 transition-colors"
                >
                  <Edit3 className="w-4 h-4" />
                  <span className="text-sm font-medium">Manage</span>
                </button>
                <button
                  type="button"
                  onClick={() => setShowAddInnovation(true)}
                  className="flex items-center space-x-1 text-[#531B93] hover:text-[#3d1470] transition-colors"
                >
                  <Plus className="w-5 h-5" />
                  <span className="text-sm font-medium">Add New</span>
                </button>
              </div>
            </div>

            {showAddInnovation && (
              <div className="mb-4 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                <div className="flex items-center space-x-2">
                  <input
                    type="text"
                    value={newInnovationName}
                    onChange={(e) => setNewInnovationName(e.target.value)}
                    placeholder="Enter new innovation product name"
                    className="flex-1 px-3 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#531B93]"
                    onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addNewInnovation())}
                  />
                  <button
                    type="button"
                    onClick={addNewInnovation}
                    className="px-4 py-2 bg-[#531B93] text-white rounded-lg hover:bg-[#3d1470] transition-colors"
                  >
                    Add
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setShowAddInnovation(false);
                      setNewInnovationName('');
                    }}
                    className="px-4 py-2 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors"
                  >
                    Cancel
                  </button>
                </div>
              </div>
            )}

            <select
              value={selectedInnovation}
              onChange={(e) => setSelectedInnovation(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#531B93]"
            >
              <option value="">Select an innovation product (optional)</option>
              {innovationProducts.map((product) => (
                <option key={product.id} value={product.name}>
                  {product.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex space-x-4 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 px-4 py-3 border border-slate-300 rounded-lg text-slate-700 hover:bg-slate-50 transition-colors font-medium"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-[#14B8A6] text-white px-4 py-3 rounded-lg hover:bg-[#0f9b8e] transition-all disabled:opacity-50 shadow-md font-semibold"
            >
              {loading ? 'Adding...' : 'Add Lead'}
            </button>
          </div>
        </form>
      </div>

      {showManageServices && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-8 relative">
            <button
              onClick={() => setShowManageServices(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <h3 className="text-2xl font-bold text-slate-800 mb-6">Manage Products & Services</h3>

            <div className="space-y-2">
              {allServices.map((service) => (
                <div
                  key={service.id}
                  className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                    service.is_active
                      ? 'border-green-200 bg-green-50'
                      : 'border-slate-200 bg-slate-50 opacity-60'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {service.is_active ? (
                      <Eye className="w-5 h-5 text-green-600" />
                    ) : (
                      <EyeOff className="w-5 h-5 text-slate-400" />
                    )}
                    <span className={`font-medium ${service.is_active ? 'text-slate-800' : 'text-slate-500'}`}>
                      {service.name}
                    </span>
                    {!service.is_active && (
                      <span className="text-xs bg-slate-200 text-slate-600 px-2 py-1 rounded">
                        Hidden
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => toggleServiceVisibility(service.id, service.is_active)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      service.is_active
                        ? 'bg-red-100 text-red-700 hover:bg-red-200'
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    {service.is_active ? 'Hide' : 'Show'}
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> Hidden services will not appear in the selection list, but remain stored in the database. You can show them again at any time.
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowManageServices(false)}
                className="px-6 py-3 bg-[#531B93] text-white rounded-lg hover:bg-[#3d1470] transition-colors font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}

      {showManageInnovation && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-xl shadow-xl max-w-2xl w-full max-h-[80vh] overflow-y-auto p-8 relative">
            <button
              onClick={() => setShowManageInnovation(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 transition-colors"
            >
              <X className="w-6 h-6" />
            </button>

            <h3 className="text-2xl font-bold text-slate-800 mb-6">Manage Innovation Products</h3>

            <div className="space-y-2">
              {allInnovation.map((product) => (
                <div
                  key={product.id}
                  className={`flex items-center justify-between p-4 rounded-lg border-2 transition-all ${
                    product.is_active
                      ? 'border-green-200 bg-green-50'
                      : 'border-slate-200 bg-slate-50 opacity-60'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    {product.is_active ? (
                      <Eye className="w-5 h-5 text-green-600" />
                    ) : (
                      <EyeOff className="w-5 h-5 text-slate-400" />
                    )}
                    <span className={`font-medium ${product.is_active ? 'text-slate-800' : 'text-slate-500'}`}>
                      {product.name}
                    </span>
                    {!product.is_active && (
                      <span className="text-xs bg-slate-200 text-slate-600 px-2 py-1 rounded">
                        Hidden
                      </span>
                    )}
                  </div>
                  <button
                    onClick={() => toggleInnovationVisibility(product.id, product.is_active)}
                    className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                      product.is_active
                        ? 'bg-red-100 text-red-700 hover:bg-red-200'
                        : 'bg-green-100 text-green-700 hover:bg-green-200'
                    }`}
                  >
                    {product.is_active ? 'Hide' : 'Show'}
                  </button>
                </div>
              ))}
            </div>

            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
              <p className="text-sm text-blue-800">
                <strong>Note:</strong> Hidden products will not appear in the selection list, but remain stored in the database. You can show them again at any time.
              </p>
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setShowManageInnovation(false)}
                className="px-6 py-3 bg-[#531B93] text-white rounded-lg hover:bg-[#3d1470] transition-colors font-semibold"
              >
                Done
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
