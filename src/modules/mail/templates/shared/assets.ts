export const BRAND_ASSETS = {
  logo: "https://res.cloudinary.com/dcmuismyt/image/upload/v1782248366/taybeen_mail_assets/egmueuz0h2lhuqik6cbw.png",
  decorBranch: "/public/OurStory.png",
  welcomeHero:
    "https://res.cloudinary.com/dcmuismyt/image/upload/v1782248368/taybeen_mail_assets/yudneublc6lmn74qrvgc.png",
  productAnnouncementHero:
    "https://res.cloudinary.com/dcmuismyt/image/upload/v1782248370/taybeen_mail_assets/dqadgp2kk4lshktmzmzg.png",
  affiliateApprovedHero:
    "https://res.cloudinary.com/dcmuismyt/image/upload/v1782248372/taybeen_mail_assets/noflcsqjsts25bpzccqj.png",
};

export const getAssetUrl = (backendUrl: string, assetKey: keyof typeof BRAND_ASSETS): string => {
  const asset = BRAND_ASSETS[assetKey];
  if (asset.startsWith("http://") || asset.startsWith("https://")) {
    return asset;
  }
  return `${backendUrl}${asset}`;
};
