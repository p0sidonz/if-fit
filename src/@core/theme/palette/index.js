const DefaultPalette = (mode, skin) => {
  // ** Brand Palette (Forest Green #2A3A30, Muted Sage #839075, White #FFFFFF, Warm Off-White #F4F3ED)
  const whiteColor = '#FFFFFF'
  const lightColor = '42, 58, 48'
  const darkColor = '244, 243, 237'
  const mainColor = mode === 'light' ? lightColor : darkColor

  const defaultBgColor = () => {
    if (skin === 'bordered' && mode === 'light') {
      return whiteColor
    } else if (skin === 'bordered' && mode === 'dark') {
      return '#1D2821'
    } else if (mode === 'light') {
      return '#F4F3ED'
    } else return '#141C17'
  }

  return {
    customColors: {
      dark: darkColor,
      main: mainColor,
      light: lightColor,
      darkBg: '#141C17',
      lightBg: '#F4F3ED',
      bodyBg: mode === 'light' ? '#F4F3ED' : '#141C17',
      trackBg: mode === 'light' ? '#EAE8DF' : '#28362D',
      avatarBg: mode === 'light' ? '#E7EAE2' : '#2A3A30',
      tooltipBg: mode === 'light' ? '#2A3A30' : '#35473C',
      tableHeaderBg: mode === 'light' ? '#EFECE3' : '#243129'
    },
    mode: mode,
    common: {
      black: '#000',
      white: whiteColor
    },
    primary: {
      light: mode === 'light' ? '#3E5346' : '#9AA88C',
      main: mode === 'light' ? '#2A3A30' : '#839075',
      dark: mode === 'light' ? '#1C2720' : '#6A785D',
      contrastText: mode === 'light' ? whiteColor : '#141C17'
    },
    secondary: {
      light: '#9BA78E',
      main: '#839075',
      dark: '#67735B',
      contrastText: whiteColor
    },
    error: {
      light: '#E06C65',
      main: '#C94A4A',
      dark: '#A83838',
      contrastText: whiteColor
    },
    warning: {
      light: '#E5B567',
      main: '#D49A3A',
      dark: '#B57F24',
      contrastText: whiteColor
    },
    info: {
      light: '#689D96',
      main: '#4A827B',
      dark: '#37645F',
      contrastText: whiteColor
    },
    success: {
      light: '#8CA67B',
      main: '#5E8252',
      dark: '#46643C',
      contrastText: whiteColor
    },
    grey: {
      50: '#F9F8F4',
      100: '#F4F3ED',
      200: '#EAE8DF',
      300: '#DFDDD2',
      400: '#BDBEB4',
      500: '#8F968C',
      600: '#6B756B',
      700: '#4F5B51',
      800: '#37443B',
      900: '#2A3A30',
      A100: '#F4F3ED',
      A200: '#EAE8DF',
      A400: '#BDBEB4',
      A700: '#4F5B51'
    },
    text: {
      primary: `rgba(${mainColor}, 0.92)`,
      secondary: `rgba(${mainColor}, 0.68)`,
      disabled: `rgba(${mainColor}, 0.42)`
    },
    divider: mode === 'light' ? '#E2DFD5' : '#2F3D34',
    background: {
      paper: mode === 'light' ? whiteColor : '#1D2821',
      default: defaultBgColor()
    },
    action: {
      active: `rgba(${mainColor}, 0.6)`,
      hover: `rgba(${mainColor}, 0.05)`,
      hoverOpacity: 0.05,
      selected: `rgba(${mainColor}, 0.09)`,
      disabled: `rgba(${mainColor}, 0.28)`,
      disabledBackground: `rgba(${mainColor}, 0.12)`,
      focus: `rgba(${mainColor}, 0.12)`
    }
  }
}

export default DefaultPalette
