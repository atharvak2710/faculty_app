import { useState, useEffect, useRef } from 'react';
import { filesAPI } from '../services/api';
import { HiOutlineUpload, HiOutlineTrash, HiOutlineDownload, HiOutlineDocument, HiOutlinePhotograph, HiOutlineEye } from 'react-icons/hi';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';

const FilesPage = () => {
  const [files, setFiles] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [preview, setPreview] = useState(null);
  const fileInput = useRef(null);

  useEffect(() => { fetchFiles(); }, [pagination.page]);

  const fetchFiles = async () => {
    try {
      setLoading(true);
      const res = await filesAPI.getAll({ page: pagination.page, limit: 12 });
      setFiles(res.data.data.files);
      setPagination(res.data.data.pagination);
    } catch (err) { console.error(err); } finally { setLoading(false); }
  };

  const handleUpload = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const formData = new FormData();
    formData.append('file', file);
    setUploading(true);
    try { await filesAPI.upload(formData); fetchFiles(); }
    catch (err) { alert(err.response?.data?.message || 'Upload failed'); }
    finally { setUploading(false); fileInput.current.value = ''; }
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this file?')) return;
    try { await filesAPI.delete(id); fetchFiles(); } catch (err) { console.error(err); }
  };

  const getFileUrl = (url) => url.startsWith('http') ? url : `${API_URL}${url}`;
  const isImage = (type) => type?.startsWith('image/');
  const formatSize = (bytes) => {
    if (bytes < 1024) return bytes + ' B';
    if (bytes < 1048576) return (bytes / 1024).toFixed(1) + ' KB';
    return (bytes / 1048576).toFixed(1) + ' MB';
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-surface-800 dark:text-surface-100">File Manager</h1>
          <p className="text-surface-400 mt-1">Upload, preview and manage your files</p>
        </div>
        <div>
          <input ref={fileInput} type="file" accept=".pdf,.jpg,.jpeg,.png" onChange={handleUpload} className="hidden" id="file-upload" />
          <label htmlFor="file-upload" className={`btn-primary flex items-center gap-2 cursor-pointer ${uploading ? 'opacity-50 pointer-events-none' : ''}`}>
            {uploading ? (
              <><div className="w-4 h-4 rounded-full border-2 border-white/30 border-t-white animate-spin" /> Uploading...</>
            ) : (
              <><HiOutlineUpload className="w-5 h-5" /> Upload File</>
            )}
          </label>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-16"><div className="w-10 h-10 rounded-full border-4 border-primary-200 border-t-primary-500 animate-spin" /></div>
      ) : files.length === 0 ? (
        <div className="glass-card p-16 text-center">
          <HiOutlineDocument className="w-16 h-16 text-surface-300 mx-auto mb-4" />
          <p className="text-surface-400 text-lg font-medium">No files uploaded yet</p>
          <p className="text-surface-300 text-sm mt-1">Upload PDF, JPEG, or PNG files (max 10MB)</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
          {files.map(file => (
            <div key={file.id} className="glass-card overflow-hidden group hover:-translate-y-1 hover:shadow-xl transition-all duration-300">
              <div className="h-40 bg-surface-100 dark:bg-surface-800 flex items-center justify-center relative overflow-hidden">
                {isImage(file.file_type) ? (
                  <img src={getFileUrl(file.file_url)} alt={file.file_name} className="w-full h-full object-cover" />
                ) : (
                  <HiOutlineDocument className="w-16 h-16 text-red-400" />
                )}
                <div className="absolute inset-0 bg-black/0 group-hover:bg-black/40 transition-all flex items-center justify-center gap-2 opacity-0 group-hover:opacity-100">
                  {isImage(file.file_type) && (
                    <button onClick={() => setPreview(file)} className="p-2 bg-white/90 rounded-xl hover:bg-white transition-colors">
                      <HiOutlineEye className="w-5 h-5 text-surface-700" />
                    </button>
                  )}
                  <a href={getFileUrl(file.file_url)} download={file.file_name} target="_blank" rel="noreferrer" className="p-2 bg-white/90 rounded-xl hover:bg-white transition-colors">
                    <HiOutlineDownload className="w-5 h-5 text-surface-700" />
                  </a>
                  <button onClick={() => handleDelete(file.id)} className="p-2 bg-red-500/90 rounded-xl hover:bg-red-500 transition-colors">
                    <HiOutlineTrash className="w-5 h-5 text-white" />
                  </button>
                </div>
              </div>
              <div className="p-4">
                <p className="text-sm font-semibold text-surface-800 dark:text-surface-100 truncate">{file.file_name}</p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-xs text-surface-400">{formatSize(file.file_size)}</span>
                  <span className="text-xs text-surface-400">{new Date(file.created_at).toLocaleDateString()}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {pagination.totalPages > 1 && (
        <div className="flex justify-center gap-2">
          {Array.from({ length: pagination.totalPages }, (_, i) => i + 1).map(page => (
            <button key={page} onClick={() => setPagination(p => ({ ...p, page }))}
              className={`w-10 h-10 rounded-xl text-sm font-medium transition-all ${pagination.page === page ? 'bg-primary-500 text-white shadow-lg shadow-primary-500/20' : 'bg-surface-100 dark:bg-surface-700 text-surface-600 dark:text-surface-300'}`}>{page}</button>
          ))}
        </div>
      )}

      {/* Preview Modal */}
      {preview && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm z-50 flex items-center justify-center p-4" onClick={() => setPreview(null)}>
          <div className="max-w-4xl max-h-[90vh] relative" onClick={e => e.stopPropagation()}>
            <button onClick={() => setPreview(null)} className="absolute -top-3 -right-3 w-8 h-8 bg-white dark:bg-surface-700 rounded-full flex items-center justify-center shadow-lg z-10 hover:bg-surface-100">✕</button>
            <img src={getFileUrl(preview.file_url)} alt={preview.file_name} className="max-w-full max-h-[85vh] rounded-2xl shadow-2xl" />
            <p className="text-center text-white mt-3 text-sm font-medium">{preview.file_name}</p>
          </div>
        </div>
      )}
    </div>
  );
};

export default FilesPage;
