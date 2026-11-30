import 'server-only';
import nodemailer from 'nodemailer';

function sendMail({ to, subject, text }) {
  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASSWORD,
    },
  });
  return transporter.sendMail({ from: process.env.EMAIL_USER, to, subject, text });
}

function activationUrl(activationToken) {
  return `${process.env.NEXT_PUBLIC_BASE_URL}/activate?token=${activationToken}`;
}

export function sendParentalApprovalEmail(parentEmail, childName, activationToken) {
  return sendMail({
    to: parentEmail,
    subject: 'Approbation parentale requise',
    text: `Bonjour,

Votre enfant ${childName} souhaite s'inscrire sur Sebi, un site de mini-jeux éducatifs. Son compte ne sera activé qu'avec votre accord.

Ce que Sebi enregistre : son prénom, son nom, son âge, son adresse email, votre adresse email, ses scores et ses récompenses.
Ce qui est visible publiquement : son prénom, l'initiale de son nom et son avatar, dans le classement des joueurs.
Politique de confidentialité : ${process.env.NEXT_PUBLIC_BASE_URL}/privacy

Pour donner votre accord, ouvrez le lien suivant (valable 7 jours) :

${activationUrl(activationToken)}

Vous pouvez retirer votre accord à tout moment en répondant à cet email : le compte et toutes ses données seront supprimés.

Si vous n'êtes pas à l'origine de cette demande, ignorez cet email : aucun compte ne sera activé.`,
  });
}

export function sendEmailVerification(email, firstName, activationToken) {
  return sendMail({
    to: email,
    subject: 'Activez votre compte Sebi',
    text: `Bonjour ${firstName},

Pour activer votre compte, cliquez sur le lien suivant (valable 7 jours) :

${activationUrl(activationToken)}

Si vous n'êtes pas à l'origine de cette inscription, ignorez cet email.`,
  });
}

export function sendAccountExistsEmail(email) {
  return sendMail({
    to: email,
    subject: 'Tentative d\'inscription sur Sebi',
    text: `Bonjour,

Quelqu'un a tenté de créer un compte Sebi avec votre adresse, qui possède déjà un compte.

Si c'était vous, connectez-vous ou utilisez « Mot de passe oublié ». Sinon, ignorez cet email.`,
  });
}

export function sendPasswordResetEmail(email, resetToken) {
  return sendMail({
    to: email,
    subject: 'Réinitialisation du mot de passe',
    text: `Bonjour,

Pour réinitialiser ton mot de passe, clique sur ce lien (valable 10 minutes) :

${process.env.NEXT_PUBLIC_BASE_URL}/reset-password?token=${resetToken}`,
  });
}
