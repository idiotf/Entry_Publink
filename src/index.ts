import getPublicUrl from './public-url'

function getProjectIdFromUrl() {
  return location.href.match(/project\/([\da-f]{24})/)?.[1]
}

const publicUrlButtons = new WeakSet<Element>
const body = document.body
if (body) new MutationObserver(() => {
  const projectId = getProjectIdFromUrl()
  if (!projectId) return

  document.querySelectorAll('div.e7reuff0 ul,div.e7o4zqs2 ul').forEach(ul => {
    // 가끔씩 버튼이 위로 올라올 때를 대비함
    const button = ul.querySelector('li:last-child')
    if (button && publicUrlButtons.has(button)) return
    ul.querySelectorAll('li').forEach(li => {
      if (publicUrlButtons.has(li)) li.remove()
    })

    const li = document.createElement('li')
    publicUrlButtons.add(li)
    ul.appendChild(li)

    const anchor = li.appendChild(document.createElement('a'))
    anchor.role = 'button'
    anchor.textContent = '전용 링크 만들기'
    
    li.addEventListener('click', async () => {
      const menu = document.querySelector('.e7reuff2')
      if (menu) {
        menu.classList.remove('css-17nv4r3')
        menu.classList.add('css-bax6hm')
        menu.removeAttribute('open')
        menu.previousElementSibling?.classList.remove('active')
      }

      const publicUrl = await getPublicUrl(projectId)
      prompt('이 링크를 복사하세요.', publicUrl)
    })
  })
}).observe(body, { childList: true, subtree: true })
