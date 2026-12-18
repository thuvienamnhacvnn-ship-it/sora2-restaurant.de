import('./app.js').catch(error=>{
  console.error(error)
  const status=document.querySelector('#status')
  status.textContent=new URLSearchParams(location.search).get('lang')==='vi'?'Không tải được mô hình. Kiểm tra kết nối và thử lại.':'Der Rundgang konnte nicht geladen werden. Bitte erneut versuchen.'
  const link=document.createElement('a')
  link.href='./0.webp'
  link.style.color='wheat'
  link.textContent=' · SoRa Foto'
  status.append(link)
})
