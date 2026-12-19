export const CLE_NUIT = "kosmos:nuit"

/** Script exécuté avant l'affichage, pour que la page s'ouvre directement en rouge si le mode nuit est activé. */
export const SCRIPT_NUIT = `try{if(localStorage.getItem("${CLE_NUIT}")==="1")document.documentElement.classList.add("nuit")}catch(e){}`
