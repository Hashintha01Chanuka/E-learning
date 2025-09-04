import express from 'express';
import axios from 'axios';

const router = express.Router();

router.get('/', async (req, res) => {
  const { url, filename } = req.query;
  if (!url) return res.status(400).send('Missing url');
  try {
    const response = await axios.get(url, { responseType: 'stream', validateStatus: null });
    console.log('Cloudinary status:', response.status, 'headers:', response.headers);

    if (response.status !== 200) {
      let errorMsg = '';
      response.data.on('data', chunk => { errorMsg += chunk.toString(); });
      response.data.on('end', () => {
        console.error('Cloudinary error response:', errorMsg);
        res.status(response.status).send('Failed to fetch file from source.');
      });
      return;
    }

    res.setHeader('Content-Disposition', `attachment; filename="${filename || 'file'}"`);
    res.setHeader('Content-Type', response.headers['content-type'] || 'application/octet-stream');
    if (response.headers['content-length']) {
      res.setHeader('Content-Length', response.headers['content-length']);
    }

    response.data.pipe(res);
    response.data.on('end', () => {
      res.end();
    });
    response.data.on('error', (err) => {
      console.error('Stream error:', err);
      res.status(500).send('Download failed');
    });
  } catch (err) {
    console.error('Proxy error:', err);
    res.status(500).send('Download failed');
  }
});

export default router; 