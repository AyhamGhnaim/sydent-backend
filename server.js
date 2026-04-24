const express = require('express');
const axios = require('axios');

const app = express();
app.use(express.json());

const SECRET_TOKEN = process.env.SECRET_TOKEN;
const GITHUB_TOKEN = process.env.GITHUB_TOKEN;
const GITHUB_REPO = 'AyhamGhnaim/SyDent';
const GITHUB_API = 'https://api.github.com';

app.post('/update-file', async (req, res) => {
  const { filename, content, token } = req.body;

  if (!token || token !== SECRET_TOKEN) {
    return res.status(401).json({ error: 'Unauthorized' });
  }

  if (!filename || content === undefined) {
    return res.status(400).json({ error: 'filename and content are required' });
  }

  try {
    const headers = {
      Authorization: `token ${GITHUB_TOKEN}`,
      Accept: 'application/vnd.github.v3+json',
    };

    let sha;
    try {
      const getRes = await axios.get(
        `${GITHUB_API}/repos/${GITHUB_REPO}/contents/${filename}`,
        { headers }
      );
      sha = getRes.data.sha;
    } catch (err) {
      if (err.response?.status !== 404) throw err;
    }

    const body = {
      message: `Update ${filename}`,
      content: Buffer.from(content).toString('base64'),
    };
    if (sha) body.sha = sha;

    await axios.put(
      `${GITHUB_API}/repos/${GITHUB_REPO}/contents/${filename}`,
      body,
      { headers }
    );

    res.json({ success: true, file: filename });
  } catch (err) {
    const msg = err.response?.data?.message || err.message;
    res.status(500).json({ error: msg });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
