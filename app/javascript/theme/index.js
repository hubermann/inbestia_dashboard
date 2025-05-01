// Tema claro
export const lightTheme = {
  token: {
    colorPrimary: '#1677ff',
    borderRadius: 6,
    colorBgContainer: '#ffffff',
    colorBgLayout: '#f0f2f5',
    colorText: 'rgba(0, 0, 0, 0.88)',
    colorTextSecondary: 'rgba(0, 0, 0, 0.45)',
  },
  components: {
    Layout: {
      headerBg: '#ffffff',
      headerHeight: 64,
      footerPadding: '24px 50px',
    },
    Menu: {
      itemHeight: 40,
      itemHoverColor: '#1677ff',
      itemSelectedColor: '#1677ff',
      itemSelectedBg: '#e6f4ff',
    },
  },
};

// Tema oscuro
export const darkTheme = {
  token: {
    colorPrimary: '#1677ff',
    borderRadius: 6,
    colorBgContainer: '#141414',
    colorBgLayout: '#000000',
    colorText: 'rgba(255, 255, 255, 0.85)',
    colorTextSecondary: 'rgba(255, 255, 255, 0.45)',
  },
  components: {
    Layout: {
      headerBg: '#141414',
      headerHeight: 64,
      footerPadding: '24px 50px',
    },
    Menu: {
      itemHeight: 40,
      itemHoverColor: '#1677ff',
      itemSelectedColor: '#1677ff',
      itemSelectedBg: 'rgba(255, 255, 255, 0.08)',
    },
  },
}; 