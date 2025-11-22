import { useEffect, useState } from 'react';
import api from '../../services/api';

const InviteManagement = () => {
  const [invites, setInvites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showModal, setShowModal] = useState(false);
  const [newInviteEmail, setNewInviteEmail] = useState('');
  const [newInviteExpiry, setNewInviteExpiry] = useState(7);
  const [filter, setFilter] = useState('all');
  const [generatedLink, setGeneratedLink] = useState(null);

  useEffect(() => {
    fetchInvites();
  }, [filter]);

  const fetchInvites = async () => {
    try {
      setLoading(true);
      const params = filter !== 'all' ? { status: filter } : {};
      const response = await api.get('/admin/invites', { params });
      setInvites(response.data.data.invites);
      setError(null);
    } catch (err) {
      console.error('Error fetching invites:', err);
      setError(err.response?.data?.message || 'Failed to fetch invites');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateInvite = async (e) => {
    e.preventDefault();
    try {
      const response = await api.post('/admin/invites', {
        email: newInviteEmail,
        expiresInDays: newInviteExpiry
      });

      setGeneratedLink(response.data.data.inviteLink);
      setNewInviteEmail('');
      setNewInviteExpiry(7);
      fetchInvites();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to generate invite');
    }
  };

  const handleRevokeInvite = async (id) => {
    if (!confirm('Are you sure you want to revoke this invite?')) return;

    try {
      await api.delete(`/admin/invites/${id}`);
      fetchInvites();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to revoke invite');
    }
  };

  const handleResendInvite = async (id) => {
    try {
      const response = await api.post(`/admin/invites/${id}/resend`);
      setGeneratedLink(response.data.data.inviteLink);
      fetchInvites();
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to resend invite');
    }
  };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    alert('Link copied to clipboard!');
  };

  const getStatusBadge = (status) => {
    const badges = {
      pending: 'bg-yellow-100 text-yellow-800',
      used: 'bg-green-100 text-green-800',
      expired: 'bg-gray-100 text-gray-800',
      revoked: 'bg-red-100 text-red-800'
    };
    return badges[status] || 'bg-gray-100 text-gray-800';
  };

  return (
    <div className="container mx-auto px-4 py-8">
      {/* Header */}
      <div className="flex justify-between items-center mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Invite Management</h1>
          <p className="text-gray-600 mt-2">Generate and manage craftsman invitation tokens</p>
        </div>
        <button
          onClick={() => setShowModal(true)}
          className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 transition-colors"
        >
          + Generate New Invite
        </button>
      </div>

      {/* Filter Tabs */}
      <div className="mb-6 flex gap-2 border-b">
        {['all', 'pending', 'used', 'expired', 'revoked'].map((status) => (
          <button
            key={status}
            onClick={() => setFilter(status)}
            className={`px-4 py-2 font-medium transition-colors ${
              filter === status
                ? 'border-b-2 border-blue-600 text-blue-600'
                : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            {status.charAt(0).toUpperCase() + status.slice(1)}
          </button>
        ))}
      </div>

      {/* Invites List */}
      {loading ? (
        <div className="text-center py-12">Loading...</div>
      ) : error ? (
        <div className="text-center py-12 text-red-600">{error}</div>
      ) : invites.length === 0 ? (
        <div className="text-center py-12 text-gray-500">No invites found</div>
      ) : (
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Email</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Created By</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Expires At</th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">Actions</th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {invites.map((invite) => (
                <tr key={invite._id}>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="text-sm font-medium text-gray-900">{invite.email}</div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`px-2 py-1 inline-flex text-xs leading-5 font-semibold rounded-full ${getStatusBadge(invite.status)}`}>
                      {invite.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {invite.createdBy?.name || 'Unknown'}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {new Date(invite.expiresAt).toLocaleDateString()}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                    {invite.status === 'pending' && (
                      <div className="flex gap-2">
                        <button
                          onClick={() => handleResendInvite(invite._id)}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          Resend
                        </button>
                        <button
                          onClick={() => handleRevokeInvite(invite._id)}
                          className="text-red-600 hover:text-red-900"
                        >
                          Revoke
                        </button>
                      </div>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Generate Invite Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full">
            <h2 className="text-2xl font-bold mb-4">Generate Invite Token</h2>
            <form onSubmit={handleGenerateInvite}>
              <div className="mb-4">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Email Address
                </label>
                <input
                  type="email"
                  value={newInviteEmail}
                  onChange={(e) => setNewInviteEmail(e.target.value)}
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="mb-6">
                <label className="block text-gray-700 text-sm font-bold mb-2">
                  Expires In (Days)
                </label>
                <input
                  type="number"
                  value={newInviteExpiry}
                  onChange={(e) => setNewInviteExpiry(Number(e.target.value))}
                  min="1"
                  max="30"
                  className="w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                  required
                />
              </div>
              <div className="flex gap-3">
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700"
                >
                  Generate
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setShowModal(false);
                    setGeneratedLink(null);
                  }}
                  className="flex-1 bg-gray-300 text-gray-700 px-4 py-2 rounded-lg hover:bg-gray-400"
                >
                  Cancel
                </button>
              </div>
            </form>

            {generatedLink && (
              <div className="mt-6 p-4 bg-green-50 rounded-lg">
                <p className="text-sm font-semibold text-green-800 mb-2">✅ Invite Generated!</p>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={generatedLink}
                    readOnly
                    className="flex-1 px-3 py-2 text-sm bg-white border rounded"
                  />
                  <button
                    onClick={() => copyToClipboard(generatedLink)}
                    className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 text-sm"
                  >
                    Copy
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default InviteManagement;
