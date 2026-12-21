import { createNode } from './mazer-geometry.js'

var NOTICE_MS = 3500

export var departureNoticeStyles =
  '.mazer-departure-notice{position:absolute;left:0;right:0;bottom:100%;margin-bottom:4px;' +
    'z-index:2;pointer-events:none;line-height:1.2;text-align:center}' +
  '.mazer-departure-notice span{display:inline-flex;box-sizing:border-box;max-width:100%;' +
    'white-space:nowrap;padding:.45em .6em;border:1px solid #475569;' +
    'border-radius:4px;background:#0f172a;color:#d5f3e5;' +
    'animation:mazer-departure-fade ' + NOTICE_MS + 'ms linear both}' +
  '.mazer-departure-notice bdi{min-width:0;overflow:hidden;text-overflow:ellipsis;margin-right:.3em}' +
  '@keyframes mazer-departure-fade{0%,93%{opacity:1}100%{opacity:0}}' +
  '@media(prefers-reduced-motion:reduce){.mazer-departure-notice span{animation:none}}'

export function getDepartedPlayers(previous, current) {
  return previous.filter(function (player) {
    return !current.some(function (remaining) {
      return remaining.playerId === player.playerId
    })
  })
}

export function createDepartureNotice(parent) {
  var notice = createNode('div', 'mazer-departure-notice')
  var timerId = 0

  notice.setAttribute('role', 'status')
  parent.appendChild(notice)

  function clear() {
    if (timerId) window.clearTimeout(timerId)
    timerId = 0
    notice.textContent = ''
  }

  function show(departed) {
    var message
    var name
    if (!departed.length) return

    clear()
    message = createNode('span', '')
    if (departed.length === 1) {
      name = createNode('bdi', '')
      name.textContent = departed[0].nick
      message.appendChild(name)
      message.appendChild(document.createTextNode(' left.'))
    } else {
      message.textContent = String(departed.length) + ' players left.'
    }
    notice.appendChild(message)
    timerId = window.setTimeout(clear, NOTICE_MS)
  }

  return { show: show, clear: clear }
}
