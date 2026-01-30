// Basic interactivity: smooth nav scrolling + open PDF
document.addEventListener('DOMContentLoaded', ()=> {
  // Smooth scroll for nav links
  document.querySelectorAll('.main-nav a, .btn').forEach(a=>{
    a.addEventListener('click', (e)=>{
      const href = a.getAttribute('href');
      if(href && href.startsWith('#')){
        e.preventDefault();
        const el = document.querySelector(href);
        if(el) el.scrollIntoView({behavior:'smooth', block:'start'});
      }
    });
  });

  // If the host environment has the uploaded PDF in same folder, link will open it.
  const pdfLink = document.getElementById('download-pdf');
  if(pdfLink){
    // replace '#' with the actual filename if present in the same folder
    // (drop-in: update filename if you rename the uploaded PDF)
    pdfLink.href = 'Shade LA_ Transforming Urban Heat Islands in South Los Angeles Census Tracts 5351.01, 2430, 2382, and 2240.10 through Equitable Shade Structures and Regenerative Design.pdf';
    pdfLink.target = '_blank';
  }
});
