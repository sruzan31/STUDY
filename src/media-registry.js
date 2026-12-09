const verifiedAt = '2026-12-09';
const simpleIconsLicense = 'CC0 1.0 Universal; trademark rights remain with the owner';
const simpleIconsLicenseUrl = 'https://github.com/simple-icons/simple-icons/blob/develop/LICENSE.md';

const companyLogos = [
  ['apple', 'Apple', 'apple'],
  ['nvidia', 'NVIDIA', 'nvidia'],
  ['alphabet', 'Google mark used for the Alphabet profile', 'google'],
  ['spacex', 'SpaceX', 'spacex'],
  ['tesla', 'Tesla', 'tesla'],
  ['meta', 'Meta', 'meta'],
];

const founderPortraits = [
  ['apple', 'steve-jobs', 'Steve Jobs', 'https://upload.wikimedia.org/wikipedia/commons/b/b9/Steve_Jobs_Headshot_2010-CROP.jpg', 'https://commons.wikimedia.org/wiki/File:Steve_Jobs_Headshot_2010-CROP.jpg', 'Matthew Yohe', 'CC BY-SA 3.0', 3259, 3194],
  ['nvidia', 'chris-malachowsky', 'Chris Malachowsky', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/5/5a/Chris_Malachowsky_%2854986972670%29.jpg/500px-Chris_Malachowsky_%2854986972670%29.jpg', 'https://commons.wikimedia.org/wiki/File:Chris_Malachowsky_(54986972670).jpg', 'Maryland GovPics', 'CC BY 4.0', 1436, 1915],
  ['microsoft', 'paul-allen', 'Paul Allen', 'https://upload.wikimedia.org/wikipedia/commons/a/a2/Paul_G._Allen_%28cropped%29.jpg', 'https://commons.wikimedia.org/wiki/File:Paul_G._Allen_(cropped).jpg', 'Miles Harris', 'CC BY-SA 3.0', 1181, 1477],
  ['amazon', 'jeff-bezos', 'Jeff Bezos', 'https://upload.wikimedia.org/wikipedia/commons/8/83/Amazon_CEO_and_founder_Jeff_Bezos_in_Seattle%2C_March_3%2C_2016.JPG', 'https://commons.wikimedia.org/wiki/File:Amazon_CEO_and_founder_Jeff_Bezos_in_Seattle,_March_3,_2016.JPG', 'U.S. Navy photo by Tim D. Godbee', 'Public domain', 855, 810],
  ['tesla', 'martin-eberhard', 'Martin Eberhard', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/6/61/Martin_Eberhard_%28cropped%29.jpg/500px-Martin_Eberhard_%28cropped%29.jpg', 'https://commons.wikimedia.org/wiki/File:Martin_Eberhard_(cropped).jpg', 'Nicki Dugan', 'CC BY-SA 2.0', 519, 728],
  ['meta', 'eduardo-saverin', 'Eduardo Saverin', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/d/dd/Eduardo_Saverin_CHINICT.JPG/500px-Eduardo_Saverin_CHINICT.JPG', 'https://commons.wikimedia.org/wiki/File:Eduardo_Saverin_CHINICT.JPG', 'Gravesv38', 'CC BY-SA 3.0', 824, 1099],
  ['meta', 'dustin-moskovitz', 'Dustin Moskovitz', 'https://thumb.wikimedia.org/wikipedia/commons/thumb/e/e1/Dustin_Moskovitz2.jpg/500px-Dustin_Moskovitz2.jpg', 'https://commons.wikimedia.org/wiki/File:Dustin_Moskovitz2.jpg', 'Moskov', 'CC BY-SA 3.0', 620, 413],
  ['meta', 'chris-hughes', 'Chris Hughes', 'https://upload.wikimedia.org/wikipedia/commons/3/3f/Chris_Hughes_%28cropped%29.jpg', 'https://commons.wikimedia.org/wiki/File:Chris_Hughes_(cropped).jpg', 'Union Square Ventures', 'CC BY 2.0', 375, 492],
];

const logoAssets = companyLogos.map(([slug, name, icon]) => ({
  assetId: `company-${slug}-logo`,
  entityId: `global-company:${slug}`,
  entityName: name,
  entityType: 'company',
  mediaType: 'image/svg+xml',
  mediaRole: 'logo',
  displayUrl: `https://cdn.simpleicons.org/${icon}/191a17`,
  originalSourceUrl: `https://raw.githubusercontent.com/simple-icons/simple-icons/develop/icons/${icon}.svg`,
  sourcePageUrl: simpleIconsLicenseUrl,
  publisher: 'Simple Icons',
  usageRightsStatus: simpleIconsLicense,
  verificationStatus: 'verified',
  lastVerifiedAt: verifiedAt,
  altText: `${name} brand mark`,
  width: 24,
  height: 24,
  storagePath: null,
}));

const portraitAssets = founderPortraits.map(([company, person, name, displayUrl, sourcePageUrl, credit, license, width, height]) => ({
  assetId: `founder-${company}-${person}`,
  entityId: `global-company:${company}:founder:${person}`,
  entityName: name,
  entityType: 'founder',
  mediaType: 'image/jpeg',
  mediaRole: 'historical founder portrait',
  displayUrl,
  originalSourceUrl: displayUrl,
  sourcePageUrl,
  publisher: 'Wikimedia Commons',
  credit,
  usageRightsStatus: license,
  verificationStatus: 'verified',
  lastVerifiedAt: verifiedAt,
  altText: `Historical portrait of ${name}`,
  width,
  height,
  storagePath: null,
}));

export const mediaAssets = Object.freeze([...logoAssets, ...portraitAssets]);

const assetsById = new Map(mediaAssets.map((asset) => [asset.assetId, asset]));

export function getMediaAsset(assetId) {
  return assetsById.get(assetId) || null;
}

const approvedPermissions = new Set([
  'permission-granted',
  'public-domain',
  'cc0-1.0',
  'cc-by-2.0',
  'cc-by-3.0',
  'cc-by-4.0',
  'cc-by-sa-2.0',
  'cc-by-sa-3.0',
  'cc-by-sa-4.0',
]);

export function isApprovedMediaPermission(permission) {
  return typeof permission === 'string'
    && approvedPermissions.has(permission.trim().toLowerCase().replace(/\s+/g, '-'));
}

export function hasSourcedMediaRights({ url, sourceUrl, license, permission, reviewedAt }) {
  if (!url || !sourceUrl || !license || !reviewedAt || !isApprovedMediaPermission(permission)) return false;
  try {
    return new URL(url).protocol === 'https:'
      && new URL(sourceUrl).protocol === 'https:';
  } catch {
    return false;
  }
}
