const fs = require('node:fs/promises');
const https = require('node:https');

const feedUrl = 'https://medium.com/feed/@stanislousvanderputt';

function download(url) {
  return new Promise((resolve, reject) => {
    https.get(url, { headers: { 'User-Agent': 'MyPortfolio Medium Feed Updater' } }, (response) => {
      let body = '';
      response.setEncoding('utf8');
      if (response.statusCode >= 300 && response.statusCode < 400 && response.headers.location) {
        response.resume();
        download(new URL(response.headers.location, url).toString()).then(resolve, reject);
        return;
      }
      response.on('data', (chunk) => { body += chunk; });
      response.on('end', () => {
        if (response.statusCode < 200 || response.statusCode >= 300) {
          reject(new Error('Medium RSS request failed: ' + response.statusCode));
          return;
        }
        resolve(body);
      });
    }).on('error', reject);
  });
}

function decodeXml(value) {
  return String(value || '')
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, '$1')
    .replace(/&#x27;|&#39;/gi, "'")
    .replace(/&quot;/gi, '"')
    .replace(/&apos;/gi, "'")
    .replace(/&amp;/gi, '&')
    .replace(/&lt;/gi, '<')
    .replace(/&gt;/gi, '>');
}

function readTag(block, tagName) {
  const expression = new RegExp('<(?:[\\w-]+:)?' + tagName + '(?:\\s[^>]*)?>([\\s\\S]*?)</(?:[\\w-]+:)?' + tagName + '>', 'i');
  const match = block.match(expression);
  return decodeXml(match ? match[1].trim() : '');
}

function stripHtml(value) {
  return decodeXml(value)
    .replace(/<script[\s\S]*?<\/script>/gi, '')
    .replace(/<style[\s\S]*?<\/style>/gi, '')
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function readImage(block) {
  const match = block.match(/<(?:media:)?(?:content|thumbnail)[^>]+url=["']([^"']+)["']/i) ||
    block.match(/<img[^>]+src=["']([^"']+)["']/i);
  return match ? decodeXml(match[1]) : '';
}

function readMetaImage(html) {
  const patterns = [
    /<meta[^>]+property=["']og:image["'][^>]+content=["']([^"']+)["']/i,
    /<meta[^>]+content=["']([^"']+)["'][^>]+property=["']og:image["']/i,
    /<meta[^>]+name=["']twitter:image["'][^>]+content=["']([^"']+)["']/i
  ];

  for (const pattern of patterns) {
    const match = html.match(pattern);
    if (match) {
      return match[1];
    }
  }

  return '';
}

async function readArticleImage(url) {
  try {
    return readMetaImage(await download(url));
  } catch (error) {
    console.warn('Unable to fetch article image:', url);
    return '';
  }
}

async function main() {
  const xml = await download(feedUrl);
  const posts = [...xml.matchAll(/<item[\s\S]*?>([\s\S]*?)<\/item>/gi)]
    .map((match) => {
      const block = match[1];
      const rawDescription = readTag(block, 'encoded') || readTag(block, 'description');
      const description = stripHtml(rawDescription).slice(0, 220);

      return {
        title: stripHtml(readTag(block, 'title')),
        link: readTag(block, 'link'),
        publishedAt: readTag(block, 'pubDate'),
        description: description.endsWith('.') ? description : description + '...',
        image: readImage(block)
      };
    })
    .filter((post) => post.title && post.link && post.publishedAt)
    .slice(0, 12);

  const latestWithImages = await Promise.all(posts.slice(0, 3).map(async (post) => ({
    ...post,
    image: post.image || await readArticleImage(new URL(post.link).origin + new URL(post.link).pathname)
  })));

  latestWithImages.forEach((post, index) => {
    posts[index] = post;
  });

  await fs.mkdir('data', { recursive: true });
  await fs.writeFile('data/medium-posts.json', JSON.stringify(posts, null, 2) + '\n');
  console.log('Updated data/medium-posts.json with ' + posts.length + ' posts.');
}

main().catch((error) => {
  console.error(error);
  process.exit(1);
});
