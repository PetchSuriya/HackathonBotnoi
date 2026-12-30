// โหลดก่อนวาดหน้า โหมดมืดจึงไม่กะพริบเป็นสีขาวก่อน คีย์เดียวกับ src/components/theme.ts
;(function () {
  var root = document.documentElement
  var apply = function (theme) {
    root.dataset.theme = theme === 'dark' ? 'dark' : 'light'
    root.style.colorScheme = root.dataset.theme
  }
  try {
    apply(localStorage.getItem('botnoi-theme'))
  } catch {
    apply('light')
  }
  // แท็บอื่นเปลี่ยนโหมด แท็บนี้เปลี่ยนตาม
  window.addEventListener('storage', function (event) {
    if (event.key === 'botnoi-theme') apply(event.newValue)
  })
})()
