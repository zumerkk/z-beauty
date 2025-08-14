import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  CardActions,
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
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemIcon
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Search as SearchIcon,
  Person as PersonIcon,
  Phone as PhoneIcon,
  Email as EmailIcon,
  Work as WorkIcon,
  Star as StarIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const Staff = () => {
  const { user } = useAuth();
  const [staff, setStaff] = useState([]);
  const [services, setServices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [departmentFilter, setDepartmentFilter] = useState('');
  const [openDialog, setOpenDialog] = useState(false);
  const [editingStaff, setEditingStaff] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    position: '',
    specialties: [],
    workingHours: {
      monday: { start: '09:00', end: '18:00', isWorking: true },
      tuesday: { start: '09:00', end: '18:00', isWorking: true },
      wednesday: { start: '09:00', end: '18:00', isWorking: true },
      thursday: { start: '09:00', end: '18:00', isWorking: true },
      friday: { start: '09:00', end: '18:00', isWorking: true },
      saturday: { start: '09:00', end: '17:00', isWorking: true },
      sunday: { start: '10:00', end: '16:00', isWorking: false }
    },
    isActive: true
  });

  const departments = [
    'Saç Tasarımı',
    'Cilt Bakımı',
    'Makyaj',
    'Nail Art',
    'Masaj & Spa',
    'Epilasyon',
    'Kaş-Kirpik',
    'Yönetim'
  ];

  const positions = [
    'Uzman',
    'Kıdemli Uzman',
    'Başuzman',
    'Koordinatör',
    'Müdür',
    'Stajyer'
  ];

  const dayNames = {
    monday: 'Pazartesi',
    tuesday: 'Salı',
    wednesday: 'Çarşamba',
    thursday: 'Perşembe',
    friday: 'Cuma',
    saturday: 'Cumartesi',
    sunday: 'Pazar'
  };

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    try {
      setLoading(true);
      const [staffRes, servicesRes] = await Promise.all([
        api.get('/staff'),
        api.get('/services')
      ]);
      
      setStaff(staffRes.data.staff || []);
      setServices(servicesRes.data.services || []);
      setError(null);
    } catch (error) {
      console.error('Veriler yüklenirken hata:', error);
      setError('Veriler yüklenemedi');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (staffMember = null) => {
    if (staffMember) {
      setEditingStaff(staffMember);
      setFormData({
        name: staffMember.name || '',
        email: staffMember.email || '',
        phone: staffMember.phone || '',
        department: staffMember.department || '',
        position: staffMember.position || '',
        specialties: staffMember.specialties || [],
        workingHours: staffMember.workingHours || formData.workingHours,
        isActive: staffMember.isActive !== false
      });
    } else {
      setEditingStaff(null);
      setFormData({
        name: '',
        email: '',
        phone: '',
        department: '',
        position: '',
        specialties: [],
        workingHours: {
          monday: { start: '09:00', end: '18:00', isWorking: true },
          tuesday: { start: '09:00', end: '18:00', isWorking: true },
          wednesday: { start: '09:00', end: '18:00', isWorking: true },
          thursday: { start: '09:00', end: '18:00', isWorking: true },
          friday: { start: '09:00', end: '18:00', isWorking: true },
          saturday: { start: '09:00', end: '17:00', isWorking: true },
          sunday: { start: '10:00', end: '16:00', isWorking: false }
        },
        isActive: true
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingStaff(null);
  };

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
  };

  const handleSpecialtiesChange = (event) => {
    const value = event.target.value;
    setFormData(prev => ({
      ...prev,
      specialties: typeof value === 'string' ? value.split(',') : value
    }));
  };

  const handleWorkingHoursChange = (day, field, value) => {
    setFormData(prev => ({
      ...prev,
      workingHours: {
        ...prev.workingHours,
        [day]: {
          ...prev.workingHours[day],
          [field]: value
        }
      }
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      if (editingStaff) {
        await api.put(`/staff/${editingStaff._id}`, formData);
      } else {
        await api.post('/staff', formData);
      }
      await fetchData();
      handleCloseDialog();
    } catch (error) {
      console.error('Personel kaydedilirken hata:', error);
      setError('Personel kaydedilemedi');
    }
  };

  const handleDelete = async (staffId) => {
    if (window.confirm('Bu personeli silmek istediğinizden emin misiniz?')) {
      try {
        await api.delete(`/staff/${staffId}`);
        await fetchData();
      } catch (error) {
        console.error('Personel silinirken hata:', error);
        setError('Personel silinemedi');
      }
    }
  };

  const filteredStaff = staff.filter(member => {
    const matchesSearch = 
      member.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
      member.phone?.includes(searchTerm);
    const matchesDepartment = !departmentFilter || member.department === departmentFilter;
    return matchesSearch && matchesDepartment;
  });

  const getDepartmentColor = (department) => {
    const colors = {
      'Saç Tasarımı': 'primary',
      'Cilt Bakımı': 'secondary',
      'Makyaj': 'error',
      'Nail Art': 'warning',
      'Masaj & Spa': 'success',
      'Epilasyon': 'info',
      'Kaş-Kirpik': 'default',
      'Yönetim': 'default'
    };
    return colors[department] || 'default';
  };

  if (loading) {
    return (
      <Box p={3}>
        <Typography>Personel bilgileri yükleniyor...</Typography>
      </Box>
    );
  }

  // Only admin can access this page
  if (user?.role !== 'admin') {
    return (
      <Box p={3}>
        <Alert severity="error">
          Bu sayfaya erişim yetkiniz bulunmamaktadır.
        </Alert>
      </Box>
    );
  }

  return (
    <Box p={3}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">
          Personel Yönetimi
        </Typography>
        <Fab
          color="primary"
          aria-label="add"
          onClick={() => handleOpenDialog()}
        >
          <AddIcon />
        </Fab>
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
            placeholder="Personel ara..."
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
            <InputLabel>Departman</InputLabel>
            <Select
              value={departmentFilter}
              label="Departman"
              onChange={(e) => setDepartmentFilter(e.target.value)}
            >
              <MenuItem value="">Tümü</MenuItem>
              {departments.map((department) => (
                <MenuItem key={department} value={department}>
                  {department}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      {/* Staff Grid */}
      <Grid container spacing={3}>
        {filteredStaff.map((member) => (
          <Grid item xs={12} sm={6} md={4} key={member._id}>
            <Card elevation={2} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flexGrow: 1 }}>
                <Box display="flex" justifyContent="space-between" alignItems="flex-start" mb={2}>
                  <Avatar sx={{ bgcolor: 'primary.main', width: 56, height: 56 }}>
                    {member.name ? member.name.charAt(0) : 'P'}
                  </Avatar>
                  <Box>
                    <Chip
                      label={member.department}
                      size="small"
                      color={getDepartmentColor(member.department)}
                      sx={{ mb: 1 }}
                    />
                    {!member.isActive && (
                      <Chip
                        label="Pasif"
                        size="small"
                        color="error"
                      />
                    )}
                  </Box>
                </Box>
                
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  {member.name}
                </Typography>
                
                <Typography variant="body2" color="primary" gutterBottom>
                  {member.position}
                </Typography>
                
                <Divider sx={{ my: 2 }} />
                
                <Box mb={2}>
                  <Box display="flex" alignItems="center" mb={1}>
                    <EmailIcon fontSize="small" color="action" />
                    <Typography variant="body2" ml={1}>
                      {member.email}
                    </Typography>
                  </Box>
                  <Box display="flex" alignItems="center">
                    <PhoneIcon fontSize="small" color="action" />
                    <Typography variant="body2" ml={1}>
                      {member.phone}
                    </Typography>
                  </Box>
                </Box>
                
                {member.specialties && member.specialties.length > 0 && (
                  <Box>
                    <Typography variant="caption" color="textSecondary">
                      Uzmanlık Alanları:
                    </Typography>
                    <Box mt={1}>
                      {member.specialties.slice(0, 3).map((specialty, index) => (
                        <Chip
                          key={index}
                          label={specialty}
                          size="small"
                          variant="outlined"
                          sx={{ mr: 0.5, mb: 0.5 }}
                        />
                      ))}
                      {member.specialties.length > 3 && (
                        <Chip
                          label={`+${member.specialties.length - 3}`}
                          size="small"
                          variant="outlined"
                        />
                      )}
                    </Box>
                  </Box>
                )}
              </CardContent>
              
              <CardActions>
                <IconButton
                  size="small"
                  onClick={() => handleOpenDialog(member)}
                  color="primary"
                >
                  <EditIcon />
                </IconButton>
                <IconButton
                  size="small"
                  onClick={() => handleDelete(member._id)}
                  color="error"
                >
                  <DeleteIcon />
                </IconButton>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {filteredStaff.length === 0 && (
        <Box textAlign="center" py={4}>
          <Typography variant="h6" color="textSecondary">
            Personel bulunamadı
          </Typography>
        </Box>
      )}

      {/* Add/Edit Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <form onSubmit={handleSubmit}>
          <DialogTitle>
            {editingStaff ? 'Personeli Düzenle' : 'Yeni Personel Ekle'}
          </DialogTitle>
          <DialogContent>
            <Grid container spacing={2}>
              <Grid item xs={12} md={6}>
                <TextField
                  autoFocus
                  margin="dense"
                  name="name"
                  label="Ad Soyad"
                  fullWidth
                  variant="outlined"
                  value={formData.name}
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
                  name="email"
                  label="E-posta"
                  type="email"
                  fullWidth
                  variant="outlined"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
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
                  name="phone"
                  label="Telefon"
                  fullWidth
                  variant="outlined"
                  value={formData.phone}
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
                  <InputLabel>Departman</InputLabel>
                  <Select
                    name="department"
                    value={formData.department}
                    label="Departman"
                    onChange={handleInputChange}
                    required
                  >
                    {departments.map((department) => (
                      <MenuItem key={department} value={department}>
                        {department}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth margin="dense">
                  <InputLabel>Pozisyon</InputLabel>
                  <Select
                    name="position"
                    value={formData.position}
                    label="Pozisyon"
                    onChange={handleInputChange}
                    required
                  >
                    {positions.map((position) => (
                      <MenuItem key={position} value={position}>
                        {position}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} md={6}>
                <FormControl fullWidth margin="dense">
                  <InputLabel>Uzmanlık Alanları</InputLabel>
                  <Select
                    multiple
                    name="specialties"
                    value={formData.specialties}
                    label="Uzmanlık Alanları"
                    onChange={handleSpecialtiesChange}
                    renderValue={(selected) => (
                      <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 0.5 }}>
                        {selected.map((value) => (
                          <Chip key={value} label={value} size="small" />
                        ))}
                      </Box>
                    )}
                  >
                    {services.map((service) => (
                      <MenuItem key={service._id} value={service.name}>
                        {service.name}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            </Grid>
            
            <Typography variant="h6" sx={{ mt: 3, mb: 2 }}>
              Çalışma Saatleri
            </Typography>
            
            {Object.entries(dayNames).map(([day, dayName]) => (
              <Grid container spacing={2} key={day} alignItems="center" sx={{ mb: 1 }}>
                <Grid item xs={3}>
                  <Typography variant="body2">{dayName}</Typography>
                </Grid>
                <Grid item xs={2}>
                  <FormControl size="small">
                    <Select
                      value={formData.workingHours[day]?.isWorking ? 'working' : 'off'}
                      onChange={(e) => handleWorkingHoursChange(day, 'isWorking', e.target.value === 'working')}
                    >
                      <MenuItem value="working">Çalışıyor</MenuItem>
                      <MenuItem value="off">İzinli</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                {formData.workingHours[day]?.isWorking && (
                  <>
                    <Grid item xs={3}>
                      <TextField
                        size="small"
                        type="time"
                        label="Başlangıç"
                        value={formData.workingHours[day]?.start || '09:00'}
                        onChange={(e) => handleWorkingHoursChange(day, 'start', e.target.value)}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                    <Grid item xs={3}>
                      <TextField
                        size="small"
                        type="time"
                        label="Bitiş"
                        value={formData.workingHours[day]?.end || '18:00'}
                        onChange={(e) => handleWorkingHoursChange(day, 'end', e.target.value)}
                        InputLabelProps={{ shrink: true }}
                      />
                    </Grid>
                  </>
                )}
              </Grid>
            ))}
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>İptal</Button>
            <Button type="submit" variant="contained">
              {editingStaff ? 'Güncelle' : 'Ekle'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default Staff;