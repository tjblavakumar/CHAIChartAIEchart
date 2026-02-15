// Color palettes for charts
export const COLOR_PALETTES = {
  frbsf: {
    name: 'FRBSF',
    colors: ['#003f5c', '#2f4b7c', '#665191', '#a05195', '#d45087', '#f95d6a', '#ff7c43', '#ffa600']
  },
  frbsfCPI: {
    name: 'FRBSF CPI Contributions',
    colors: ['#87CEEB', '#90EE90', '#FFD700', '#1E3A8A', '#FF6B6B', '#9370DB'],
    description: 'Food & Energy (light blue), Core Goods (green), Core Services (yellow), Shelter (dark blue)'
  },
  tableau: {
    name: 'Tableau',
    colors: ['#4e79a7', '#f28e2c', '#e15759', '#76b7b2', '#59a14f', '#edc949', '#af7aa1', '#ff9da7']
  },
  economist: {
    name: 'Economist',
    colors: ['#6794a7', '#014d64', '#01a2d9', '#7ad2f6', '#00887d', '#adadad', '#7c260b', '#ee8f71']
  },
  colorblind: {
    name: 'Colorblind Safe',
    colors: ['#0173b2', '#de8f05', '#029e73', '#cc78bc', '#ca9161', '#fbafe4', '#949494', '#ece133']
  }
};

export const getColorFromPalette = (palette, index) => {
  const colors = COLOR_PALETTES[palette]?.colors || COLOR_PALETTES.frbsf.colors;
  return colors[index % colors.length];
};
