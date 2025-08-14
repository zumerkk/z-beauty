import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  IconButton,
  Chip,
  Avatar,
  Fab,
  Alert,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  TablePagination
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  CalendarToday as CalendarIcon,
  AccessTime as TimeIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Email as EmailIcon
} from '@mui/icons-material';
import { DateTimePicker } from '@mui/x-date-pickers/DateTimePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { tr } from 'date-fns/locale';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const Appointments = () => {
  const { user } = useAuth();
  const [appointments, setAppointments] = useState([]);
  const [services, setServices] = useState([]);
  const [staff, setStaff] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingAppointment, setEditingAppointment] = useState(null);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [formData, setFormData] = useState({
    customerName: '',
    customerEmail: '',
    customerPhone: '',
    serviceId: '',
    staffId: '',
    appointmentDate: new Date(),
    notes: '',
    status: 'scheduled'
  });

  const statusOptions = [
    { value: 'scheduled', label: 'Planlandı', color: 'primary' },
    { value: 'confirmed', label: 'Onaylandı', color: 'info' },
    { value: 'in-progress', label: 'Devam Ediyor', color: 'warning' },
    { value: 'completed', label: 'Tamamlandı', color: 'success' },
    { value: 'cancelled', label: 'İptal Edildi', color: 'error' },
    { value: 'no-show', label: 'Gelmedi', color: 'default' }
  ];

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [appointmentsRes, servicesRes, staffRes] = await Promise.all([
        api.get('/appointments'),
        api.get('/services'),
        api.get('/staff')
      ]);
      
      setAppointments(appointmentsRes.data.appointments || []);
      setServices(servicesRes.data.services || []);
      setStaff(staffRes.data.staff || []);
      setError(null);
    } catch (error) {
      console.error('Veriler yüklenirken hata:', error);
      setError('Veriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (appointment = null) => {
    if (appointment) {
      setEditingAppointment(appointment);
      setFormData({
        customerName: appointment.customerName || '',
        customerEmail: appointment.customerEmail || '',
        customerPhone: appointment.customerPhone || '',
        serviceId: appointment.serviceId?._id || appointment.serviceId || '',
        staffId: appointment.staffId?._id || appointment.staffId || '',
        appointmentDate: new Date(appointment.appointmentDate) || new Date(),
        notes: appointment.notes || '',
        status: appointment.status || 'scheduled'
      });
    } else {
      setEditingAppointment(null);
      setFormData({
        customerName: '',
        customerEmail: '',
        customerPhone: '',
        serviceId: '',
        staffId: '',
        appointmentDate: new Date(),
        notes: '',
        status: 'scheduled'
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingAppointment(null);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({
      ...prev,
      appointmentDate: date
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingAppointment) {
        await api.put(`/appointments/${editingAppointment._id}`, formData);
      } else {
        await api.post('/appointments', formData);
      }
      await fetchData();
      handleCloseDialog();
    } catch (error) {
      console.error('Randevu kaydedilirken hata:', error);
      setError('Randevu kaydedilemedi');
    }
  };

  const handleDelete = async (appointmentId) => {
    if (window.confirm('Bu randevuyu silmek istediğinizden emin misiniz?')) {
      try {
        await api.delete(`/appointments/${appointmentId}`);
        await fetchData();
      } catch (error) {
        console.error('Randevu silinirken hata:', error);
        setError('Randevu silinemedi');
      }
    }
  };

  const handleStatusChange = async (appointmentId, newStatus) => {
    try {
      await api.put(`/appointments/${appointmentId}`, { status: newStatus });
      await fetchData();
    } catch (error) {
      console.error('Durum güncellenirken hata:', error);
      setError('Durum güncellenemedi');
    }
  };

  const filteredAppointments = appointments.filter(appointment => {
    const matchesSearch = 
      appointment.customerName?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.customerEmail?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      appointment.customerPhone?.includes(searchTerm);
    const matchesStatus = !statusFilter || appointment.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusChip = (status) => {
    const statusOption = statusOptions.find(option => option.value === status);
    return (
      <Chip
        label={statusOption?.label || status}
        color={statusOption?.color || 'default'}
        size="small"
      />
    );
  };

  const formatDate = (date) => {
    return new Date(date).toLocaleString('tr-TR', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (loading) {
    return (
      <Box p={3}>
        <Typography>Randevular yükleniyor...</Typography>
      </Box>
    );
  }

  return (
    <LocalizationProvider dateAdapter={AdapterDateFns} adapterLocale={tr}>
      <Box p={3}>
        {/* Header */}
        <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
          <Typography variant="h4" fontWeight="bold">
            Randevular
          </Typography>
          {(user?.role === 'admin' || user?.role === 'staff') && (
            <Fab
              color="primary"
              aria-label="add"
              onClick={() => handleOpenDialog()}
            >
              <AddIcon />
            </Fab>
          )}
        </Box>

        {error && (
          <Alert severity="error" sx={{ mb: 3 }}>
            {error}
          </Alert>
        )}

        {/* Filters */}
        <Grid container spacing={2} mb={3}>
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Müşteri ara..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    <SearchIcon />
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={6}>
            <FormControl fullWidth>
              <InputLabel>Durum</InputLabel>
              <Select
                value={statusFilter}
                label="Durum"
                onChange={(e) => setStatusFilter(e.target.value)}
              >
                <MenuItem value="">Tümü</MenuItem>
                {statusOptions.map((option) => (
                  <MenuItem key={option.value} value={option.value}>
                    {option.label}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
        </Grid>

        {/* Appointments Table */}
        <TableContainer component={Paper} elevation={2}>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Müşteri</TableCell>
                <TableCell>Hizmet</TableCell>
                <TableCell>Personel</TableCell>
                <TableCell>Tarih & Saat</TableCell>
                <TableCell>Durum</TableCell>
                <TableCell align="center">İşlemler</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {filteredAppointments
                .slice(page * rowsPerPage, page * rowsPerPage + rowsPerPage)
                .map((appointment) => (
                <TableRow key={appointment._id}>
                  <TableCell>
                    <Box>
                      <Typography variant="body2" fontWeight="bold">
                        {appointment.customerName}
                      </Typography>
                      <Typography variant="caption" color="textSecondary">
                        {appointment.customerEmail}
                      </Typography>
                      <br />
                      <Typography variant="caption" color="textSecondary">
                        {appointment.customerPhone}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    {appointment.serviceId?.name || 'Hizmet'}
                  </TableCell>
                  <TableCell>
                    {appointment.staffId?.name || 'Personel'}
                  </TableCell>
                  <TableCell>
                    {formatDate(appointment.appointmentDate)}
                  </TableCell>
                  <TableCell>
                    <FormControl size="small" sx={{ minWidth: 120 }}>
                      <Select
                        value={appointment.status}
                        onChange={(e) => handleStatusChange(appointment._id, e.target.value)}
                        disabled={user?.role === 'user'}
                      >
                        {statusOptions.map((option) => (
                          <MenuItem key={option.value} value={option.value}>
                            {option.label}
                          </MenuItem>
                        ))}
                      </Select>
                    </FormControl>
                  </TableCell>
                  <TableCell align="center">
                    {(user?.role === 'admin' || user?.role === 'staff') && (
                      <>
                        <IconButton
                          size="small"
                          onClick={() => handleOpenDialog(appointment)}
                          color="primary"
                        >
                          <EditIcon />
                        </IconButton>
                        <IconButton
                          size="small"
                          onClick={() => handleDelete(appointment._id)}
                          color="error"
                        >
                          <DeleteIcon />
                        </IconButton>
                      </>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          <TablePagination
            rowsPerPageOptions={[5, 10, 25]}
            component="div"
            count={filteredAppointments.length}
            rowsPerPage={rowsPerPage}
            page={page}
            onPageChange={(event, newPage) => setPage(newPage)}
            onRowsPerPageChange={(event) => {
              setRowsPerPage(parseInt(event.target.value, 10));
              setPage(0);
            }}
            labelRowsPerPage="Sayfa başına satır:"
            labelDisplayedRows={({ from, to, count }) => `${from}-${to} / ${count}`}
          />
        </TableContainer>

        {/* Add/Edit Dialog */}
        <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
          <form onSubmit={handleSubmit}>
            <DialogTitle>
              {editingAppointment ? 'Randevuyu Düzenle' : 'Yeni Randevu Ekle'}
            </DialogTitle>
            <DialogContent>
              <Grid container spacing={2}>
                <Grid item xs={12} md={6}>
                  <TextField
                    autoFocus
                    margin="dense"
                    name="customerName"
                    label="Müşteri Adı"
                    fullWidth
                    variant="outlined"
                    value={formData.customerName}
                    onChange={handleInputChange}
                    required
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PersonIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    margin="dense"
                    name="customerEmail"
                    label="E-posta"
                    type="email"
                    fullWidth
                    variant="outlined"
                    value={formData.customerEmail}
                    onChange={handleInputChange}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <EmailIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <TextField
                    margin="dense"
                    name="customerPhone"
                    label="Telefon"
                    fullWidth
                    variant="outlined"
                    value={formData.customerPhone}
                    onChange={handleInputChange}
                    InputProps={{
                      startAdornment: (
                        <InputAdornment position="start">
                          <PhoneIcon />
                        </InputAdornment>
                      ),
                    }}
                  />
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="dense">
                    <InputLabel>Hizmet</InputLabel>
                    <Select
                      name="serviceId"
                      value={formData.serviceId}
                      label="Hizmet"
                      onChange={handleInputChange}
                      required
                    >
                      {services.map((service) => (
                        <MenuItem key={service._id} value={service._id}>
                          {service.name} - ₺{service.price}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <FormControl fullWidth margin="dense">
                    <InputLabel>Personel</InputLabel>
                    <Select
                      name="staffId"
                      value={formData.staffId}
                      label="Personel"
                      onChange={handleInputChange}
                      required
                    >
                      {staff.map((member) => (
                        <MenuItem key={member._id} value={member._id}>
                          {member.name}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12} md={6}>
                  <DateTimePicker
                    label="Randevu Tarihi"
                    value={formData.appointmentDate}
                    onChange={handleDateChange}
                    renderInput={(params) => (
                      <TextField
                        {...params}
                        fullWidth
                        margin="dense"
                        variant="outlined"
                        required
                      />
                    )}
                  />
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth margin="dense">
                    <InputLabel>Durum</InputLabel>
                    <Select
                      name="status"
                      value={formData.status}
                      label="Durum"
                      onChange={handleInputChange}
                    >
                      {statusOptions.map((option) => (
                        <MenuItem key={option.value} value={option.value}>
                          {option.label}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <TextField
                    margin="dense"
                    name="notes"
                    label="Notlar"
                    fullWidth
                    multiline
                    rows={3}
                    variant="outlined"
                    value={formData.notes}
                    onChange={handleInputChange}
                  />
                </Grid>
              </Grid>
            </DialogContent>
            <DialogActions>
              <Button onClick={handleCloseDialog}>İptal</Button>
              <Button type="submit" variant="contained">
                {editingAppointment ? 'Güncelle' : 'Ekle'}
              </Button>
            </DialogActions>
          </form>
        </Dialog>
      </Box>
    </LocalizationProvider>
  );
};

export default Appointments;