import React from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemButton,
  ListItemIcon,
  ListItemText,
  Divider,
  Box,
  Typography,
  Collapse,
  IconButton,
  Tooltip
} from '@mui/material';
import {
  Dashboard as DashboardIcon,
  People as PeopleIcon,
  Business as BusinessIcon,
  Analytics as AnalyticsIcon,
  Assessment as AssessmentIcon,
  TrendingUp as TrendingUpIcon,
  Schedule as ScheduleIcon,
  RoomService as ServiceIcon,
  Group as StaffIcon,
  Settings as SettingsIcon,
  Person as PersonIcon,
  ExpandLess,
  ExpandMore,
  ChevronLeft as ChevronLeftIcon,
  ChevronRight as ChevronRightIcon,
  Speed as SpeedIcon,
  Psychology as PsychologyIcon,
  SentimentSatisfied as ExperienceIcon
} from '@mui/icons-material';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';

const DRAWER_WIDTH = 240;
const DRAWER_WIDTH_COLLAPSED = 60;

const Sidebar = ({ open, onToggle }) => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user } = useAuth();
  const [expandedItems, setExpandedItems] = React.useState({});

  const handleItemClick = (path) => {
    navigate(path);
  };

  const handleExpandClick = (item) => {
    setExpandedItems(prev => ({
      ...prev,
      [item]: !prev[item]
    }));
  };

  const isActive = (path) => {
    return location.pathname === path;
  };

  const menuItems = [
    {
      title: 'Dashboard',
      icon: <DashboardIcon />,
      path: '/dashboard',
      roles: ['admin', 'staff', 'user']
    },
    {
      title: 'CRM',
      icon: <PeopleIcon />,
      path: '/crm',
      roles: ['admin', 'staff']
    },
    {
      title: 'Yetenek Yönetimi',
      icon: <PsychologyIcon />,
      path: '/talent',
      roles: ['admin', 'staff']
    },
    {
      title: 'Operasyonel Mükemmellik',
      icon: <SpeedIcon />,
      path: '/operations',
      roles: ['admin', 'staff']
    },
    {
      title: 'İş Zekası',
      icon: <AnalyticsIcon />,
      path: '/intelligence',
      roles: ['admin', 'staff']
    },
    {
      title: 'Müşteri Deneyimi',
      icon: <ExperienceIcon />,
      path: '/experience',
      roles: ['admin', 'staff']
    },
    {
      title: 'Hizmetler',
      icon: <ServiceIcon />,
      path: '/services',
      roles: ['admin', 'staff']
    },
    {
      title: 'Randevular',
      icon: <ScheduleIcon />,
      path: '/appointments',
      roles: ['admin', 'staff']
    },
    {
      title: 'Personel',
      icon: <StaffIcon />,
      path: '/staff',
      roles: ['admin']
    },
    {
      title: 'Kullanıcılar',
      icon: <PersonIcon />,
      path: '/users',
      roles: ['admin']
    }
  ];

  const bottomMenuItems = [
    {
      title: 'Profil',
      icon: <PersonIcon />,
      path: '/profile',
      roles: ['admin', 'staff', 'user']
    },
    {
      title: 'Ayarlar',
      icon: <SettingsIcon />,
      path: '/settings',
      roles: ['admin', 'staff', 'user']
    }
  ];

  const filteredMenuItems = menuItems.filter(item => 
    item.roles.includes(user?.role || 'user')
  );

  const filteredBottomMenuItems = bottomMenuItems.filter(item => 
    item.roles.includes(user?.role || 'user')
  );

  const renderMenuItem = (item, index) => {
    const active = isActive(item.path);
    
    return (
      <ListItem key={index} disablePadding>
        <Tooltip title={!open ? item.title : ''} placement="right">
          <ListItemButton
            onClick={() => handleItemClick(item.path)}
            sx={{
              minHeight: 48,
              justifyContent: open ? 'initial' : 'center',
              px: 2.5,
              backgroundColor: active ? 'primary.main' : 'transparent',
              color: active ? 'white' : 'text.primary',
              '&:hover': {
                backgroundColor: active ? 'primary.dark' : 'action.hover',
              },
              borderRadius: 1,
              mx: 1,
              mb: 0.5
            }}
          >
            <ListItemIcon
              sx={{
                minWidth: 0,
                mr: open ? 3 : 'auto',
                justifyContent: 'center',
                color: active ? 'white' : 'text.secondary',
              }}
            >
              {item.icon}
            </ListItemIcon>
            <ListItemText
              primary={item.title}
              sx={{
                opacity: open ? 1 : 0,
                '& .MuiListItemText-primary': {
                  fontSize: '0.875rem',
                  fontWeight: active ? 600 : 400
                }
              }}
            />
          </ListItemButton>
        </Tooltip>
      </ListItem>
    );
  };

  return (
    <Drawer
      variant="permanent"
      sx={{
        width: open ? DRAWER_WIDTH : DRAWER_WIDTH_COLLAPSED,
        flexShrink: 0,
        '& .MuiDrawer-paper': {
          width: open ? DRAWER_WIDTH : DRAWER_WIDTH_COLLAPSED,
          boxSizing: 'border-box',
          transition: 'width 0.3s ease',
          overflowX: 'hidden',
          backgroundColor: 'background.paper',
          borderRight: '1px solid',
          borderColor: 'divider',
        },
      }}
    >
      {/* Header */}
      <Box
        sx={{
          display: 'flex',
          alignItems: 'center',
          justifyContent: open ? 'space-between' : 'center',
          px: open ? 2 : 1,
          py: 2,
          minHeight: 64,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        {open && (
          <Typography variant="h6" noWrap component="div" sx={{ fontWeight: 600, color: 'primary.main' }}>
            Z-Beauty
          </Typography>
        )}
        <IconButton onClick={onToggle} size="small">
          {open ? <ChevronLeftIcon /> : <ChevronRightIcon />}
        </IconButton>
      </Box>

      {/* Main Menu */}
      <Box sx={{ flexGrow: 1, py: 1 }}>
        <List>
          {filteredMenuItems.map((item, index) => renderMenuItem(item, index))}
        </List>
      </Box>

      {/* Bottom Menu */}
      <Box sx={{ borderTop: '1px solid', borderColor: 'divider', py: 1 }}>
        <List>
          {filteredBottomMenuItems.map((item, index) => renderMenuItem(item, index))}
        </List>
      </Box>

      {/* User Info */}
      {open && (
        <Box
          sx={{
            p: 2,
            borderTop: '1px solid',
            borderColor: 'divider',
            backgroundColor: 'grey.50',
          }}
        >
          <Typography variant="body2" fontWeight={600} noWrap>
            {user?.name || 'Kullanıcı'}
          </Typography>
          <Typography variant="caption" color="text.secondary" noWrap>
            {user?.role === 'admin' ? 'Yönetici' : user?.role === 'staff' ? 'Personel' : 'Kullanıcı'}
          </Typography>
        </Box>
      )}
    </Drawer>
  );
};

export default Sidebar;