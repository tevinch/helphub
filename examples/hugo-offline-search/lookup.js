import { createSearch } from './public/_search/client.js'

const script = document.currentScript
const home = script.dataset.home
const index = new URL('.', script.src)
const root = new URL('../', index)

function fetchJSON(name) {
  if (!/^[\w.-]+\.json$/.test(name)) throw Error('Unexpected index file')
  return new Promise((resolve, reject) => {
    const tag = document.createElement('script')
    tag.src = new URL(name + '.js', index)
    tag.onload = tag.onerror = () => {
      tag.remove()
      if (Object.hasOwn(tag, 'indexData')) resolve(tag.indexData)
      else reject(Error('Could not load ' + name))
    }
    document.head.append(tag)
  })
}

function destination(hit) {
  if (!hit.pageUrl.startsWith(home)) throw Error('Page outside the site')
  const path = hit.pageUrl.slice(home.length)
  const url = new URL('./' + path, root)
  if (!url.href.startsWith(root.href)) throw Error('Page outside the archive')
  if (url.pathname.endsWith('/')) url.pathname += 'index.html'
  url.hash = hit.anchor
  return url.href
}

const client = createSearch({ fetchJSON })
const status = document.querySelector('#status')
const results = document.querySelector('#results')
let revision = 0
document.querySelector('#lookup').addEventListener('submit', async event => {
  event.preventDefault()
  const ticket = ++revision
  const query = new FormData(event.target).get('query')
  status.textContent = 'Searching…'
  results.replaceChildren()
  try {
    const page = await client.search(query)
    if (ticket !== revision) return
    for (const hit of page.results) {
      const item = document.createElement('li')
      const link = document.createElement('a')
      link.href = destination(hit)
      link.textContent = hit.hierarchy.join(' › ')
      item.append(link)
      results.append(item)
    }
    status.textContent = 'Showing ' + page.results.length + ' of ' + page.total
  } catch (error) {
    if (ticket === revision) status.textContent = error.message
  }
})
