/* Applies the saved appearance before first paint, and points the browser bar color at it.
   Key: "theme" = "system" | "light" | "dark" */
(function(){try{var t=JSON.parse(localStorage.getItem("theme"));if(t==="light"||t==="dark"){document.documentElement.setAttribute("data-theme",t);
var c=t==="dark"?"#05050e":"#f2f2f7";document.querySelectorAll('meta[name="theme-color"]').forEach(function(m){m.removeAttribute("media");m.setAttribute("content",c)})}}catch(e){}})();
