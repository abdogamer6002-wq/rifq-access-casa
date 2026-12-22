import type { Lang } from "./types";

const COPY: Record<
  Lang,
  {
    account: string;
    accountIntro: string;
    email: string;
    password: string;
    signIn: string;
    signUp: string;
    signOut: string;
    localOnly: string;
    needSignIn: string;
    syncStarting: string;
    syncReady: string;
    syncFailed: string;
    confirmEmail: string;
    adminOnly: string;
    support: string;
    supportIntro: string;
    ticketSubject: string;
    message: string;
    createTicket: string;
    reply: string;
    send: string;
    ticketEmpty: string;
    ticketOpen: string;
    ticketClosed: string;
    ticketSent: string;
  }
> = {
  fr: {
    account: "Compte RIFQ",
    accountIntro:
      "Connectez-vous pour synchroniser vos données privées et participer à la communauté depuis vos appareils.",
    email: "Adresse e-mail",
    password: "Mot de passe",
    signIn: "Se connecter",
    signUp: "Créer un compte",
    signOut: "Se déconnecter",
    localOnly:
      "Mode local : les changements de cet appareil ne sont pas partagés. Ajoutez vos clés Supabase pour activer les comptes et la synchronisation.",
    needSignIn: "Connectez-vous ou créez un compte pour partager les données entre appareils.",
    syncStarting: "Connexion et synchronisation en cours…",
    syncReady: "Synchronisation en direct activée",
    syncFailed: "La synchronisation a échoué",
    confirmEmail:
      "Compte créé. Vérifiez votre e-mail pour confirmer l'inscription, puis connectez-vous.",
    adminOnly: "Cette page est réservée aux comptes administrateur RIFQ.",
    support: "Assistance RIFQ",
    supportIntro:
      "Créez un ticket privé et retrouvez vos messages sur vos appareils après connexion.",
    ticketSubject: "Sujet",
    message: "Votre message",
    createTicket: "Créer un ticket",
    reply: "Votre réponse",
    send: "Envoyer",
    ticketEmpty: "Aucun ticket pour le moment.",
    ticketOpen: "Ouvert",
    ticketClosed: "Fermé",
    ticketSent: "Message envoyé.",
  },
  ar: {
    account: "حساب رفق",
    accountIntro: "سجّل الدخول لمزامنة بياناتك الخاصة واستخدام المجتمع من أجهزتك.",
    email: "البريد الإلكتروني",
    password: "كلمة المرور",
    signIn: "تسجيل الدخول",
    signUp: "إنشاء حساب",
    signOut: "تسجيل الخروج",
    localOnly:
      "الوضع المحلي: تغييرات هذا الجهاز غير مشتركة. أضف مفاتيح Supabase لتفعيل الحسابات والمزامنة.",
    needSignIn: "سجّل الدخول أو أنشئ حساباً لمشاركة البيانات بين الأجهزة.",
    syncStarting: "جارٍ الاتصال والمزامنة…",
    syncReady: "المزامنة المباشرة مفعّلة",
    syncFailed: "تعذرت المزامنة",
    confirmEmail: "تم إنشاء الحساب. أكّد التسجيل من بريدك الإلكتروني ثم سجّل الدخول.",
    adminOnly: "هذه الصفحة مخصصة لحسابات إدارة رفق فقط.",
    support: "دعم رفق",
    supportIntro: "أنشئ تذكرة خاصة وتابع رسائلك على أجهزتك بعد تسجيل الدخول.",
    ticketSubject: "الموضوع",
    message: "رسالتك",
    createTicket: "إنشاء تذكرة",
    reply: "ردك",
    send: "إرسال",
    ticketEmpty: "لا توجد تذاكر بعد.",
    ticketOpen: "مفتوحة",
    ticketClosed: "مغلقة",
    ticketSent: "تم إرسال الرسالة.",
  },
  ary: {
    account: "حساب رفق",
    accountIntro: "دخل لحسابك باش يتزامنو البيانات الخاصة ديالك وتستعمل المجموعة من الأجهزة ديالك.",
    email: "الإيميل",
    password: "كلمة المرور",
    signIn: "دخول",
    signUp: "دير حساب",
    signOut: "خرج من الحساب",
    localOnly:
      "الوضع المحلي: التغييرات ديال هاد الجهاز ما كيتشاركو. زيد مفاتيح Supabase باش تخدم الحسابات والمزامنة.",
    needSignIn: "دخل لحسابك ولا دير حساب جديد باش تشارك البيانات بين الأجهزة.",
    syncStarting: "كنربطو وكنزامنو…",
    syncReady: "المزامنة المباشرة خدامة",
    syncFailed: "المزامنة ما خداماش",
    confirmEmail: "تدار الحساب. أكد التسجيل من الإيميل ومن بعد دخل.",
    adminOnly: "هاد الصفحة غير لحسابات الإدارة ديال رفق.",
    support: "مساعدة رفق",
    supportIntro: "دير طلب مساعدة خاص ورجع للرسائل ديالك من الأجهزة ديالك من بعد الدخول.",
    ticketSubject: "الموضوع",
    message: "الرسالة ديالك",
    createTicket: "دير طلب المساعدة",
    reply: "الجواب ديالك",
    send: "صيفط",
    ticketEmpty: "ما كاين حتى طلب دابا.",
    ticketOpen: "مفتوح",
    ticketClosed: "مسدود",
    ticketSent: "تصيفطات الرسالة.",
  },
  en: {
    account: "RIFQ account",
    accountIntro: "Sign in to sync your private data and use the community across your devices.",
    email: "Email address",
    password: "Password",
    signIn: "Sign in",
    signUp: "Create account",
    signOut: "Sign out",
    localOnly:
      "Local mode: changes on this device are not shared. Add your Supabase keys to enable accounts and syncing.",
    needSignIn: "Sign in or create an account to share data across devices.",
    syncStarting: "Connecting and syncing…",
    syncReady: "Live sync is on",
    syncFailed: "Sync failed",
    confirmEmail: "Account created. Check your email to confirm, then sign in.",
    adminOnly: "This page is for RIFQ administrator accounts only.",
    support: "RIFQ support",
    supportIntro:
      "Create a private ticket and access its messages on your devices after signing in.",
    ticketSubject: "Subject",
    message: "Your message",
    createTicket: "Create ticket",
    reply: "Your reply",
    send: "Send",
    ticketEmpty: "No support tickets yet.",
    ticketOpen: "Open",
    ticketClosed: "Closed",
    ticketSent: "Message sent.",
  },
  es: {
    account: "Cuenta RIFQ",
    accountIntro:
      "Inicia sesión para sincronizar tus datos privados y usar la comunidad en tus dispositivos.",
    email: "Correo electrónico",
    password: "Contraseña",
    signIn: "Iniciar sesión",
    signUp: "Crear cuenta",
    signOut: "Cerrar sesión",
    localOnly:
      "Modo local: los cambios de este dispositivo no se comparten. Añade tus claves de Supabase para activar cuentas y sincronización.",
    needSignIn: "Inicia sesión o crea una cuenta para compartir datos entre dispositivos.",
    syncStarting: "Conectando y sincronizando…",
    syncReady: "Sincronización en directo activada",
    syncFailed: "Error de sincronización",
    confirmEmail: "Cuenta creada. Confirma el registro desde tu correo y después inicia sesión.",
    adminOnly: "Esta página es solo para cuentas administradoras de RIFQ.",
    support: "Ayuda de RIFQ",
    supportIntro:
      "Crea un ticket privado y consulta tus mensajes en tus dispositivos al iniciar sesión.",
    ticketSubject: "Asunto",
    message: "Tu mensaje",
    createTicket: "Crear ticket",
    reply: "Tu respuesta",
    send: "Enviar",
    ticketEmpty: "Todavía no hay tickets.",
    ticketOpen: "Abierto",
    ticketClosed: "Cerrado",
    ticketSent: "Mensaje enviado.",
  },
  zgh: {
    account: "ⴰⵎⵉⴹⴰⵏ ⵏ RIFQ",
    accountIntro: "ⵙⵙⴽⵛⵎ ⵉⴷⵔⵉⵙⵏ ⵉⵏⴽ ⵙⴳ ⵉⵙⵎⴰⵍ ⵏⵏⴽ.",
    email: "ⵉⵎⴰⵢⵍ",
    password: "ⵜⴰⵡⵓⵔⵉⵔⵜ",
    signIn: "ⵙⵙⴽⵛⵎ",
    signUp: "ⵙⵏⵓⵍⴼⵓ ⴰⵎⵉⴹⴰⵏ",
    signOut: "ⴼⴼⵖ ⵙⴳ ⵓⵎⵉⴹⴰⵏ",
    localOnly: "ⴰⵙⵡⵉⵔ ⴰⴷⵖⵔⴰⵏ: ⵉⵙⵏⴼⵍⵏ ⵓⵔ ⵎⵙⴰⵡⴰⴹⵏ ⴰⵔ ⴷⴰⵖ.",
    needSignIn: "ⵙⵙⴽⵛⵎ ⵏⵖ ⵙⵏⵓⵍⴼⵓ ⴰⵎⵉⴹⴰⵏ ⵉ ⵓⵎⵙⴰⵡⴰⴹ ⴳⵔ ⵉⴱⵏⵏⴰⵢⵏ.",
    syncStarting: "ⴰⵙⵙⵎⵔⵙ ⴷ ⵓⵙⵎⵏⵉⴷ…",
    syncReady: "ⴰⵙⵎⵏⵉⴷ ⵓⵙⵔⵉⴷ ⵉⵙⵎⵔⵙ",
    syncFailed: "ⴰⵙⵎⵏⵉⴷ ⵓⵔ ⵉⵙⵎⵔⵙ",
    confirmEmail: "ⵙⵏⵓⵍⴼⵓ ⵉⵎⵉⴹⴰⵏ. ⵙⵙⵎⵔⵙ ⴰⵎⴰⵢⵍ ⵏⵏⴽ.",
    adminOnly: "ⴰⴷ ⵉⵙⵎⵔⵙ ⵉ ⵉⵎⵉⴹⴰⵏⵏ ⵏ ⵓⵏⴱⴰⴹ RIFQ.",
    support: "ⴰⵙⵏⴰⴼ ⵏ RIFQ",
    supportIntro: "ⵙⵏⵓⵍⴼⵓ ⴰⵙⵓⵜⵍ ⵓⵙⵔⵉⴷ ⴷ ⵙⵎⵔⵙ ⵉⵎⵙⴰⵡⴰⴹⵏ ⵏⵏⴽ.",
    ticketSubject: "ⴰⵙⵏⵜⵍ",
    message: "ⵜⵉⵣⵏⵜ ⵏⵏⴽ",
    createTicket: "ⵙⵏⵓⵍⴼⵓ ⴰⵙⵓⵜⵍ",
    reply: "ⵜⴰⵔⵔⴰ ⵏⵏⴽ",
    send: "ⴰⵣⵏ",
    ticketEmpty: "ⵓⵍⴰⵛ ⴰⵙⵓⵜⵍ ⴰⵔ ⴷⴰⵖ.",
    ticketOpen: "ⵉⵍⴷⵉ",
    ticketClosed: "ⵉⵎⴷⵉ",
    ticketSent: "ⵜⵓⵣⵏ ⵜⵉⵣⵏⵜ.",
  },
};

export function cloudCopy(lang: Lang) {
  return COPY[lang];
}
