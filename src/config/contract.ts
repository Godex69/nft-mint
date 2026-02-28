export const CONTRACT = "0xd270932D150425784797CF043db7Bf46aC78E62D" as `0x${string}`;
export const METADATA_CID = "bafybeidl65bdddxwzk7lcxwaw32qlikmhlrchiqgjglp2gylfljyixo7yi";
export const IMAGES_CID = "bafybeidhz7iwutdkaumn4abd2leyzv35dmczjsn7wn2pgpvxchq4ug4oja";
export const IPFS_GATEWAY = "https://ipfs.io/ipfs";

// Token #0 → image "1.png", token #1 → "2.png" etc.
export const getImageUrl = (tokenId: number) =>
  `${IPFS_GATEWAY}/${IMAGES_CID}/${tokenId + 1}.png`;

export const getMetadataUrl = (tokenId: number) =>
  `${IPFS_GATEWAY}/${METADATA_CID}/${tokenId + 1}`;
