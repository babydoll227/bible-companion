/* Applies the saved appearance before first paint. Key: "theme" = "system" | "light" | "dark" */
(function(){try{var t=JSON.parse(localStorage.getItem("theme"));if(t==="light"||t==="dark")document.documentElement.setAttribute("data-theme",t)}catch(e){}})();
