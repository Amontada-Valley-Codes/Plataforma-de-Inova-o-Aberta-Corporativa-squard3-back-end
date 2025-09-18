import nodemailer from 'nodemailer';

async function testEmail() {
  const transporter = nodemailer.createTransport({
    host: 'smtp.gmail.com',
    port: 587,
    secure: false, // STARTTLS
    auth: {
      user: 'jonatasmarquessousa@gmail.com',
      pass: 'ygomavnckofqetkk', // senha de app SEM espaços
    },
  });

  try {
    const info = await transporter.sendMail({
      from: '"Teste" <jonatasmarquessousa@gmail.com>',
      to: 'liandersonr18@gmail.com',
      subject: 'Teste SMTP',
      text: 'Funcionou!',
      html: '<p>Funcionou!</p>',
    });

    console.log('E-mail enviado:', info.messageId);
  } catch (err) {
    console.error('Erro ao enviar:', err);
  }
}

testEmail();