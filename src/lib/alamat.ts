/** Alamat Sulu yang sedang dibuka, untuk pesan dan layar kelas. */
export const alamatSitus = (jalur = ""): string => `${window.location.origin}${jalur}`;
/** Tautan yang dibagikan ke orang lain. Isinya ada sesudah tanda #, jadi tidak pernah dikirim ke server mana pun. */
export const alamatBagi = (jalur: string, isi: string): string => `${alamatSitus(jalur)}#${isi}`;
