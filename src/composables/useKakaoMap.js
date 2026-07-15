// Kakao Maps SDK와 마커 상태를 한 곳에서 관리한다.
let sdkPromise = null
let mapInstance = null
let infoWindow = null
const markersByCategory = new Map()

function loadSdk() {
  if (typeof window === 'undefined') return Promise.reject(new Error('브라우저에서만 지도를 사용할 수 있습니다.'))
  if (window.kakao?.maps) {
    return new Promise((resolve) => window.kakao.maps.load(resolve))
  }
  if (sdkPromise) return sdkPromise

  const key = import.meta.env.VITE_KAKAO_MAP_KEY
  console.log(import.meta.env)
  console.log(key)

  if (!key) return Promise.reject(new Error('Kakao Maps JavaScript 키가 설정되지 않았습니다.'))

  sdkPromise = new Promise((resolve, reject) => {
    const script = document.createElement('script')
    script.dataset.localhubKakao = 'true'
    script.async = true
    script.src = `https://dapi.kakao.com/v2/maps/sdk.js?appkey=${encodeURIComponent(key)}&autoload=false`
    script.onload = () => {
      if (!window.kakao?.maps) {
        reject(new Error('Kakao Maps SDK를 초기화하지 못했습니다.'))
        return
      }
      window.kakao.maps.load(resolve)
    }
    script.onerror = () => reject(new Error('Kakao Maps SDK를 불러오지 못했습니다.'))
    document.head.appendChild(script)
  }).catch((error) => {
    sdkPromise = null
    throw error
  })

  return sdkPromise
}

function detachCategory(catId) {
  const entries = markersByCategory.get(catId) || []
  entries.forEach(({ marker }) => marker.setMap(null))
  markersByCategory.delete(catId)
}

function createInfoContent(item, catId, onDetail) {
  const wrapper = document.createElement('article')
  wrapper.className = 'localhub-map-popup'
  wrapper.style.cssText = 'width:250px;padding:12px;font-family:Pretendard,system-ui,sans-serif;box-sizing:border-box;'

  if (item.firstimage) {
    const image = document.createElement('img')
    image.src = item.firstimage
    image.alt = ''
    image.style.cssText = 'width:100%;height:110px;object-fit:cover;border-radius:8px;display:block;margin-bottom:10px;background:#faf7f2;'
    image.onerror = () => image.remove()
    wrapper.appendChild(image)
  }

  const title = document.createElement('strong')
  title.textContent = item.title || '이름 미제공'
  title.style.cssText = 'display:block;font-size:14px;line-height:1.4;margin-bottom:6px;color:#1c1b1a;'
  wrapper.appendChild(title)

  const address = document.createElement('p')
  address.textContent = item.addr1 || '주소 미제공'
  address.style.cssText = 'margin:0;color:#726c66;font-size:12px;line-height:1.45;'
  wrapper.appendChild(address)

  if (item.tel) {
    const tel = document.createElement('p')
    tel.textContent = item.tel
    tel.style.cssText = 'margin:3px 0 0;color:#726c66;font-size:12px;line-height:1.45;'
    wrapper.appendChild(tel)
  }

  const button = document.createElement('button')
  button.type = 'button'
  button.textContent = '상세 정보 보기 →'
  button.style.cssText = 'margin-top:10px;padding:0;border:0;background:transparent;color:#c81e3a;font:700 12px Pretendard,system-ui,sans-serif;cursor:pointer;'
  button.addEventListener('click', () => onDetail?.(catId, String(item.contentid)))
  wrapper.appendChild(button)

  return wrapper
}

function openMarker(entry) {
  if (!mapInstance || !infoWindow || !entry) return false
  const content = createInfoContent(entry.item, entry.catId, entry.onDetail)
  infoWindow.setContent(content)
  infoWindow.open(mapInstance, entry.marker)
  return true
}

async function mount(element, { center = { lat: 37.5665, lng: 126.978 }, level = 8 } = {}) {
  if (!element) throw new Error('지도를 표시할 영역을 찾지 못했습니다.')
  await loadSdk()
  clear()

  const latitude = Number.isFinite(Number(center.lat)) ? Number(center.lat) : 37.5665
  const longitude = Number.isFinite(Number(center.lng)) ? Number(center.lng) : 126.978
  mapInstance = new window.kakao.maps.Map(element, {
    center: new window.kakao.maps.LatLng(latitude, longitude),
    level,
  })
  infoWindow = new window.kakao.maps.InfoWindow({ zIndex: 10, removable: true })
  return mapInstance
}

function addMarkers(items, catId, onDetail) {
  if (!mapInstance || !window.kakao?.maps || !Array.isArray(items)) return []
  detachCategory(catId)

  const entries = []
  items.forEach((item) => {
    const latitude = Number.parseFloat(item.mapy)
    const longitude = Number.parseFloat(item.mapx)
    if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return

    const marker = new window.kakao.maps.Marker({
      map: mapInstance,
      position: new window.kakao.maps.LatLng(latitude, longitude),
      title: item.title || '',
    })
    const entry = { marker, item, catId, onDetail }
    window.kakao.maps.event.addListener(marker, 'click', () => openMarker(entry))
    entries.push(entry)
  })

  markersByCategory.set(catId, entries)
  return entries
}

function filterByCategory(catId, on) {
  const entries = markersByCategory.get(catId) || []
  entries.forEach(({ marker }) => marker.setMap(on ? mapInstance : null))
  if (!on) infoWindow?.close()
}

function focusMarker(catId, contentid, level = 4) {
  const targetId = String(contentid)
  const entry = (markersByCategory.get(catId) || []).find(
    ({ item }) => String(item.contentid) === targetId
  )
  if (!entry || !mapInstance) return false

  entry.marker.setMap(mapInstance)
  mapInstance.setLevel(level)
  mapInstance.panTo(entry.marker.getPosition())
  window.setTimeout(() => openMarker(entry), 250)
  return true
}

function resize() {
  if (!mapInstance) return
  mapInstance.relayout()
}

function clear() {
  infoWindow?.close()
  for (const catId of markersByCategory.keys()) detachCategory(catId)
}

export function useKakaoMap() {
  return {
    mount,
    addMarkers,
    filterByCategory,
    clear,
    focusMarker,
    resize,
  }
}
