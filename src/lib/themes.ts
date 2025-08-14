
export type Theme = {
  name: string;
  label: string;
  cssVars: {
    '--background': string;
    '--foreground': string;
    '--card': string;
    '--card-foreground': string;
    '--popover': string;
    '--popover-foreground': string;
    '--primary': string;
    '--primary-foreground': string;
    '--secondary': string;
    '--secondary-foreground': string;
    '--muted': string;
    '--muted-foreground': string;
    '--accent': string;
    '--accent-foreground': string;
    '--destructive': string;
    '--destructive-foreground': string;
    '--border': string;
    '--input': string;
    '--ring': string;
  };
};

export const themes: Theme[] = [
  {
    name: 'minimal-nav',
    label: 'Minimal Nav',
    cssVars: {
      '--background': '232 20% 11%',
      '--foreground': '210 20% 98%',
      '--card': '232 20% 11%',
      '--card-foreground': '210 20% 98%',
      '--popover': '232 20% 11%',
      '--popover-foreground': '210 20% 98%',
      '--primary': '262.1 83.3% 57.8%',
      '--primary-foreground': '210 20% 98%',
      '--secondary': '240 3.7% 15.9%',
      '--secondary-foreground': '210 20% 98%',
      '--muted': '240 3.7% 15.9%',
      '--muted-foreground': '240 5% 64.9%',
      '--accent': '240 3.7% 15.9%',
      '--accent-foreground': '210 20% 98%',
      '--destructive': '0 62.8% 30.6%',
      '--destructive-foreground': '210 20% 98%',
      '--border': '240 3.7% 25%',
      '--input': '240 3.7% 15.9%',
      '--ring': '262.1 83.3% 57.8%',
    },
  },
  {
    name: 'professional',
    label: 'Professional',
    cssVars: {
      '--background': '0 0% 100%',
      '--foreground': '222.2 47.4% 11.2%',
      '--card': '0 0% 100%',
      '--card-foreground': '222.2 47.4% 11.2%',
      '--popover': '0 0% 100%',
      '--popover-foreground': '222.2 47.4% 11.2%',
      '--primary': '210 40% 96.1%',
      '--primary-foreground': '222.2 47.4% 1.2%',
      '--secondary': '210 40% 96.1%',
      '--secondary-foreground': '222.2 47.4% 1.2%',
      '--muted': '210 40% 96.1%',
      '--muted-foreground': '215.4 16.3% 46.9%',
      '--accent': '210 40% 96.1%',
      '--accent-foreground': '222.2 47.4% 1.2%',
      '--destructive': '0 100% 50%',
      '--destructive-foreground': '210 40% 98%',
      '--border': '214.3 31.8% 91.4%',
      '--input': '214.3 31.8% 91.4%',
      '--ring': '222.2 47.4% 11.2%',
    },
  },
  {
    name: 'red-gaming',
    label: 'Red Gaming',
    cssVars: {
        '--background': '0 0% 4%',
        '--foreground': '0 0% 98%',
        '--card': '0 0% 4%',
        '--card-foreground': '0 0% 98%',
        '--popover': '0 0% 4%',
        '--popover-foreground': '0 0% 98%',
        '--primary': '0 72.2% 50.6%',
        '--primary-foreground': '0 85.7% 97.3%',
        '--secondary': '0 0% 14.9%',
        '--secondary-foreground': '0 0% 98%',
        '--muted': '0 0% 14.9%',
        '--muted-foreground': '0 0% 63.9%',
        '--accent': '0 0% 14.9%',
        '--accent-foreground': '0 0% 98%',
        '--destructive': '0 62.8% 30.6%',
        '--destructive-foreground': '0 0% 98%',
        '--border': '0 0% 20%',
        '--input': '0 0% 14.9%',
        '--ring': '0 72.2% 50.6%',
    },
  },
  {
    name: 'cyberpunk',
    label: 'Cyberpunk',
    cssVars: {
      '--background': '226 80% 5%',
      '--foreground': '140 100% 95%',
      '--card': '226 80% 5%',
      '--card-foreground': '140 100% 95%',
      '--popover': '226 80% 5%',
      '--popover-foreground': '140 100% 95%',
      '--primary': '140 90% 50%',
      '--primary-foreground': '226 80% 5%',
      '--secondary': '226 80% 15%',
      '--secondary-foreground': '140 100% 95%',
      '--muted': '226 80% 15%',
      '--muted-foreground': '226 80% 70%',
      '--accent': '226 80% 15%',
      '--accent-foreground': '140 100% 95%',
      '--destructive': '330 90% 50%',
      '--destructive-foreground': '0 0% 100%',
      '--border': '226 80% 30%',
      '--input': '226 80% 15%',
      '--ring': '140 90% 50%',
    },
  },
  {
    name: 'forest',
    label: 'Forest',
    cssVars: {
      '--background': '40 20% 98%',
      '--foreground': '100 30% 10%',
      '--card': '40 20% 98%',
      '--card-foreground': '100 30% 10%',
      '--popover': '40 20% 98%',
      '--popover-foreground': '100 30% 10%',
      '--primary': '100 40% 35%',
      '--primary-foreground': '40 20% 98%',
      '--secondary': '40 15% 90%',
      '--secondary-foreground': '100 30% 10%',
      '--muted': '40 15% 90%',
      '--muted-foreground': '100 30% 40%',
      '--accent': '40 15% 90%',
      '--accent-foreground': '100 30% 10%',
      '--destructive': '0 70% 40%',
      '--destructive-foreground': '40 20% 98%',
      '--border': '40 15% 85%',
      '--input': '40 15% 90%',
      '--ring': '100 40% 35%',
    },
  },
  {
    name: 'ocean',
    label: 'Ocean',
    cssVars: {
      '--background': '210 50% 15%',
      '--foreground': '200 30% 90%',
      '--card': '210 50% 15%',
      '--card-foreground': '200 30% 90%',
      '--popover': '210 50% 15%',
      '--popover-foreground': '200 30% 90%',
      '--primary': '190 80% 60%',
      '--primary-foreground': '210 50% 15%',
      '--secondary': '210 50% 25%',
      '--secondary-foreground': '200 30% 90%',
      '--muted': '210 50% 25%',
      '--muted-foreground': '200 30% 60%',
      '--accent': '210 50% 25%',
      '--accent-foreground': '200 30% 90%',
      '--destructive': '0 80% 60%',
      '--destructive-foreground': '0 0% 100%',
      '--border': '210 50% 40%',
      '--input': '210 50% 25%',
      '--ring': '190 80% 60%',
    },
  },
];
