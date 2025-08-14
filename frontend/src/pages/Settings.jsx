import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  TextField,
  Switch,
  FormControlLabel,
  Alert,
  Divider,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Select,
  MenuItem,
  FormControl,
  InputLabel,
  Chip,
  IconButton,
  Accordion,
  AccordionSummary,
  AccordionDetails
} from '@mui/material';
import {
  Notifications as NotificationsIcon,
  Security as SecurityIcon,
  Palette as PaletteIcon,
  Language as LanguageIcon,
  Storage as StorageIcon,
  Backup as BackupIcon,
  Delete as DeleteIcon,
  ExpandMore as ExpandMoreIcon,
  Save as SaveIcon,
  Restore as RestoreIcon,
  Download as DownloadIcon,
  Upload as UploadIcon
} from '@mui/icons-material';
import { useAuth } from '../contexts/AuthContext';
import api from '../services/api';

const Settings = () => {
  const { user } = useAuth();
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [openDeleteDialog, setOpenDeleteDialog] = useState(false);
  const [openBackupDialog, setOpenBackupDialog] = useState(false);
  
  const [settings, setSettings] = useState({
    // Notification Settings
    emailNotifications: true,
    smsNotifications: false,
    pushNotifications: true,
    appointmentReminders: true,
    promotionalEmails: false,
    
    // Security Settings
    twoFactorAuth: false,
    sessionTimeout: 30,
    loginAlerts: true,
    
    // Appearance Settings
    theme: 'light',
    language: 'tr',
    dateFormat: 'dd/mm/yyyy',
    timeFormat: '24h',
    
    // Business Settings
    businessName: '',
    businessAddress: '',
    businessPhone: '',
    businessEmail: '',
    workingHours: {
      monday: { start: '09:00', end: '18:00', closed: false },
      tuesday: { start: '09:00', end: '18:00', closed: false },
      wednesday: { start: '09:00', end: '18:00', closed: false },
      thursday: { start: '09:00', end: '18:00', closed: false },
      friday: { start: '09:00', end: '18:00', closed: false },
      saturday: { start: '10:00', end: '16:00', closed: false },
      sunday: { start: '10:00', end: '16:00', closed: true }
    },
    
    // System Settings
    autoBackup: true,
    backupFrequency: 'daily',
    dataRetention: 365
  });

  useEffect(() => {
    fetchSettings();
  }, []);

  const fetchSettings = async () => {
    try {
      const response = await api.get('/settings');
      if (response.data) {
        setSettings(prev => ({ ...prev, ...response.data }));
      }
    } catch (error) {
      console.error('Ayarlar yüklenirken hata:', error);
    }
  };

  const handleSettingChange = (category, key, value) => {
    setSettings(prev => ({
      ...prev,
      [category]: {
        ...prev[category],
        [key]: value
      }
    }));
  };

  const handleSimpleSettingChange = (key, value) => {
    setSettings(prev => ({
      ...prev,
      [key]: value
    }));
  };

  const handleWorkingHoursChange = (day, field, value) => {
    setSettings(prev => ({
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

  const handleSaveSettings = async () => {
    setLoading(true);
    setError(null);
    setSuccess(null);
    
    try {
      await api.put('/settings', settings);
      setSuccess('Ayarlar başarıyla kaydedildi');
    } catch (error) {
      setError('Ayarlar kaydedilirken hata oluştu');
    } finally {
      setLoading(false);
    }
  };

  const handleBackupData = async () => {
    try {
      const response = await api.post('/settings/backup');
      const blob = new Blob([JSON.stringify(response.data)], { type: 'application/json' });
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `z-beauty-backup-${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(url);
      document.body.removeChild(a);
      setSuccess('Yedekleme başarıyla oluşturuldu');
    } catch (error) {
      setError('Yedekleme oluşturulurken hata oluştu');
    }
  };

  const handleRestoreData = async (event) => {
    const file = event.target.files[0];
    if (!file) return;
    
    try {
      const text = await file.text();
      const data = JSON.parse(text);
      await api.post('/settings/restore', data);
      setSuccess('Veriler başarıyla geri yüklendi');
      fetchSettings();
    } catch (error) {
      setError('Veriler geri yüklenirken hata oluştu');
    }
  };

  const handleDeleteAccount = async () => {
    try {
      await api.delete('/users/account');
      setSuccess('Hesap silme işlemi başlatıldı');
      setOpenDeleteDialog(false);
    } catch (error) {
      setError('Hesap silinirken hata oluştu');
    }
  };

  const getDayName = (day) => {
    const days = {
      monday: 'Pazartesi',
      tuesday: 'Salı',
      wednesday: 'Çarşamba',
      thursday: 'Perşembe',
      friday: 'Cuma',
      saturday: 'Cumartesi',
      sunday: 'Pazar'
    };
    return days[day] || day;
  };

  return (
    <Box p={3}>
      {/* Header */}
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4" fontWeight="bold">
          Ayarlar
        </Typography>
        <Button
          startIcon={<SaveIcon />}
          onClick={handleSaveSettings}
          variant="contained"
          disabled={loading}
        >
          Kaydet
        </Button>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 3 }}>
          {error}
        </Alert>
      )}

      {success && (
        <Alert severity="success" sx={{ mb: 3 }}>
          {success}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Notification Settings */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <NotificationsIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight="bold">
                  Bildirim Ayarları
                </Typography>
              </Box>
              <List>
                <ListItem>
                  <ListItemText primary="E-posta Bildirimleri" />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={settings.emailNotifications}
                      onChange={(e) => handleSimpleSettingChange('emailNotifications', e.target.checked)}
                    />
                  </ListItemSecondaryAction>
                </ListItem>
                <ListItem>
                  <ListItemText primary="SMS Bildirimleri" />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={settings.smsNotifications}
                      onChange={(e) => handleSimpleSettingChange('smsNotifications', e.target.checked)}
                    />
                  </ListItemSecondaryAction>
                </ListItem>
                <ListItem>
                  <ListItemText primary="Push Bildirimleri" />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={settings.pushNotifications}
                      onChange={(e) => handleSimpleSettingChange('pushNotifications', e.target.checked)}
                    />
                  </ListItemSecondaryAction>
                </ListItem>
                <ListItem>
                  <ListItemText primary="Randevu Hatırlatmaları" />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={settings.appointmentReminders}
                      onChange={(e) => handleSimpleSettingChange('appointmentReminders', e.target.checked)}
                    />
                  </ListItemSecondaryAction>
                </ListItem>
                <ListItem>
                  <ListItemText primary="Promosyon E-postaları" />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={settings.promotionalEmails}
                      onChange={(e) => handleSimpleSettingChange('promotionalEmails', e.target.checked)}
                    />
                  </ListItemSecondaryAction>
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Security Settings */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <SecurityIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight="bold">
                  Güvenlik Ayarları
                </Typography>
              </Box>
              <List>
                <ListItem>
                  <ListItemText primary="İki Faktörlü Doğrulama" />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={settings.twoFactorAuth}
                      onChange={(e) => handleSimpleSettingChange('twoFactorAuth', e.target.checked)}
                    />
                  </ListItemSecondaryAction>
                </ListItem>
                <ListItem>
                  <ListItemText primary="Giriş Uyarıları" />
                  <ListItemSecondaryAction>
                    <Switch
                      checked={settings.loginAlerts}
                      onChange={(e) => handleSimpleSettingChange('loginAlerts', e.target.checked)}
                    />
                  </ListItemSecondaryAction>
                </ListItem>
                <ListItem>
                  <ListItemText primary="Oturum Zaman Aşımı (dakika)" />
                  <ListItemSecondaryAction>
                    <TextField
                      type="number"
                      value={settings.sessionTimeout}
                      onChange={(e) => handleSimpleSettingChange('sessionTimeout', parseInt(e.target.value))}
                      size="small"
                      sx={{ width: 80 }}
                    />
                  </ListItemSecondaryAction>
                </ListItem>
              </List>
            </CardContent>
          </Card>
        </Grid>

        {/* Appearance Settings */}
        <Grid item xs={12} md={6}>
          <Card elevation={2}>
            <CardContent>
              <Box display="flex" alignItems="center" mb={2}>
                <PaletteIcon color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6" fontWeight="bold">
                  Görünüm Ayarları
                </Typography>
              </Box>
              <Grid container spacing={2}>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Tema</InputLabel>
                    <Select
                      value={settings.theme}
                      onChange={(e) => handleSimpleSettingChange('theme', e.target.value)}
                      label="Tema"
                    >
                      <MenuItem value="light">Açık</MenuItem>
                      <MenuItem value="dark">Koyu</MenuItem>
                      <MenuItem value="auto">Otomatik</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Dil</InputLabel>
                    <Select
                      value={settings.language}
                      onChange={(e) => handleSimpleSettingChange('language', e.target.value)}
                      label="Dil"
                    >
                      <MenuItem value="tr">Türkçe</MenuItem>
                      <MenuItem value="en">English</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Tarih Formatı</InputLabel>
                    <Select
                      value={settings.dateFormat}
                      onChange={(e) => handleSimpleSettingChange('dateFormat', e.target.value)}
                      label="Tarih Formatı"
                    >
                      <MenuItem value="dd/mm/yyyy">DD/MM/YYYY</MenuItem>
                      <MenuItem value="mm/dd/yyyy">MM/DD/YYYY</MenuItem>
                      <MenuItem value="yyyy-mm-dd">YYYY-MM-DD</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
                <Grid item xs={6}>
                  <FormControl fullWidth>
                    <InputLabel>Saat Formatı</InputLabel>
                    <Select
                      value={settings.timeFormat}
                      onChange={(e) => handleSimpleSettingChange('timeFormat', e.target.value)}
                      label="Saat Formatı"
                    >
                      <MenuItem value="24h">24 Saat</MenuItem>
                      <MenuItem value="12h">12 Saat</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </CardContent>
          </Card>
        </Grid>

        {/* Business Settings */}
        {(user?.role === 'admin' || user?.role === 'staff') && (
          <Grid item xs={12} md={6}>
            <Card elevation={2}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  İşletme Bilgileri
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="İşletme Adı"
                      value={settings.businessName}
                      onChange={(e) => handleSimpleSettingChange('businessName', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={12}>
                    <TextField
                      fullWidth
                      label="Adres"
                      multiline
                      rows={2}
                      value={settings.businessAddress}
                      onChange={(e) => handleSimpleSettingChange('businessAddress', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="Telefon"
                      value={settings.businessPhone}
                      onChange={(e) => handleSimpleSettingChange('businessPhone', e.target.value)}
                    />
                  </Grid>
                  <Grid item xs={6}>
                    <TextField
                      fullWidth
                      label="E-posta"
                      type="email"
                      value={settings.businessEmail}
                      onChange={(e) => handleSimpleSettingChange('businessEmail', e.target.value)}
                    />
                  </Grid>
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* Working Hours */}
        {(user?.role === 'admin' || user?.role === 'staff') && (
          <Grid item xs={12}>
            <Card elevation={2}>
              <CardContent>
                <Typography variant="h6" fontWeight="bold" gutterBottom>
                  Çalışma Saatleri
                </Typography>
                <Grid container spacing={2}>
                  {Object.entries(settings.workingHours).map(([day, hours]) => (
                    <Grid item xs={12} sm={6} md={4} lg={3} key={day}>
                      <Card variant="outlined">
                        <CardContent>
                          <Typography variant="subtitle2" gutterBottom>
                            {getDayName(day)}
                          </Typography>
                          <FormControlLabel
                            control={
                              <Switch
                                checked={!hours.closed}
                                onChange={(e) => handleWorkingHoursChange(day, 'closed', !e.target.checked)}
                              />
                            }
                            label="Açık"
                          />
                          {!hours.closed && (
                            <Box mt={1}>
                              <TextField
                                type="time"
                                label="Başlangıç"
                                value={hours.start}
                                onChange={(e) => handleWorkingHoursChange(day, 'start', e.target.value)}
                                size="small"
                                fullWidth
                                sx={{ mb: 1 }}
                              />
                              <TextField
                                type="time"
                                label="Bitiş"
                                value={hours.end}
                                onChange={(e) => handleWorkingHoursChange(day, 'end', e.target.value)}
                                size="small"
                                fullWidth
                              />
                            </Box>
                          )}
                        </CardContent>
                      </Card>
                    </Grid>
                  ))}
                </Grid>
              </CardContent>
            </Card>
          </Grid>
        )}

        {/* System Settings */}
        {user?.role === 'admin' && (
          <Grid item xs={12}>
            <Card elevation={2}>
              <CardContent>
                <Box display="flex" alignItems="center" mb={2}>
                  <StorageIcon color="primary" sx={{ mr: 1 }} />
                  <Typography variant="h6" fontWeight="bold">
                    Sistem Ayarları
                  </Typography>
                </Box>
                
                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography>Yedekleme Ayarları</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Grid container spacing={2}>
                      <Grid item xs={12}>
                        <FormControlLabel
                          control={
                            <Switch
                              checked={settings.autoBackup}
                              onChange={(e) => handleSimpleSettingChange('autoBackup', e.target.checked)}
                            />
                          }
                          label="Otomatik Yedekleme"
                        />
                      </Grid>
                      <Grid item xs={6}>
                        <FormControl fullWidth>
                          <InputLabel>Yedekleme Sıklığı</InputLabel>
                          <Select
                            value={settings.backupFrequency}
                            onChange={(e) => handleSimpleSettingChange('backupFrequency', e.target.value)}
                            label="Yedekleme Sıklığı"
                          >
                            <MenuItem value="daily">Günlük</MenuItem>
                            <MenuItem value="weekly">Haftalık</MenuItem>
                            <MenuItem value="monthly">Aylık</MenuItem>
                          </Select>
                        </FormControl>
                      </Grid>
                      <Grid item xs={6}>
                        <TextField
                          fullWidth
                          label="Veri Saklama Süresi (gün)"
                          type="number"
                          value={settings.dataRetention}
                          onChange={(e) => handleSimpleSettingChange('dataRetention', parseInt(e.target.value))}
                        />
                      </Grid>
                      <Grid item xs={12}>
                        <Box display="flex" gap={2}>
                          <Button
                            startIcon={<DownloadIcon />}
                            onClick={handleBackupData}
                            variant="outlined"
                          >
                            Yedek Al
                          </Button>
                          <Button
                            startIcon={<UploadIcon />}
                            component="label"
                            variant="outlined"
                          >
                            Yedek Yükle
                            <input
                              type="file"
                              accept=".json"
                              hidden
                              onChange={handleRestoreData}
                            />
                          </Button>
                        </Box>
                      </Grid>
                    </Grid>
                  </AccordionDetails>
                </Accordion>

                <Accordion>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography color="error">Tehlikeli İşlemler</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Alert severity="warning" sx={{ mb: 2 }}>
                      Bu işlemler geri alınamaz. Lütfen dikkatli olun.
                    </Alert>
                    <Button
                      startIcon={<DeleteIcon />}
                      onClick={() => setOpenDeleteDialog(true)}
                      variant="outlined"
                      color="error"
                    >
                      Hesabı Sil
                    </Button>
                  </AccordionDetails>
                </Accordion>
              </CardContent>
            </Card>
          </Grid>
        )}
      </Grid>

      {/* Delete Account Dialog */}
      <Dialog open={openDeleteDialog} onClose={() => setOpenDeleteDialog(false)}>
        <DialogTitle>Hesabı Sil</DialogTitle>
        <DialogContent>
          <Alert severity="error" sx={{ mb: 2 }}>
            Bu işlem geri alınamaz! Tüm verileriniz kalıcı olarak silinecektir.
          </Alert>
          <Typography>
            Hesabınızı silmek istediğinizden emin misiniz?
          </Typography>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDeleteDialog(false)}>İptal</Button>
          <Button onClick={handleDeleteAccount} color="error" variant="contained">
            Hesabı Sil
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default Settings;