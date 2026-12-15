# MAX — PWA 1.0

Aplicativo web instalável para Android, com chat, reconhecimento de fala (quando suportado), síntese de voz, histórico local e backend de IA.

## Publicar no Replit
1. Crie um projeto Node.js no Replit.
2. Envie os arquivos desta pasta mantendo a estrutura.
3. Em **Secrets**, adicione `OPENAI_API_KEY` com sua chave de API. Nunca coloque a chave no `public/`.
4. Opcional: adicione `OPENAI_MODEL` com um modelo disponível na sua conta. O padrão é `gpt-4.1-mini`.
5. Execute `npm start` e publique como aplicação web.
6. Abra a URL HTTPS publicada no Chrome do Android. Use o menu ⋮ > **Instalar app** ou **Adicionar à tela inicial**.

## Executar localmente
Requer Node.js 20+:
```bash
npm install
OPENAI_API_KEY=sua_chave npm start
```
Abra `http://localhost:3000`.

## O que já funciona
- Interface responsiva e PWA com service worker.
- Histórico de conversa no armazenamento local do navegador.
- Botão de microfone usando Web Speech API quando disponível.
- Leitura de respostas com SpeechSynthesis; a voz masculina depende das vozes instaladas no Android.
- Endpoint `/api/chat` que chama o serviço de IA no servidor.

## Limites desta versão
- A IA online exige chave de API e acesso à internet; o chat não gera respostas inteligentes offline.
- Memória persistente nesta versão é o histórico local enviado como contexto, não aprendizado automático nem banco de dados na nuvem.
- A voz selecionada depende do mecanismo de voz do Android/navegador; nem todo aparelho oferece uma voz masculina pt-BR.
- Controle do Android e automações MacroDroid ainda não estão conectados. Isso será uma etapa posterior.
- Para instalação PWA, publique em HTTPS.
