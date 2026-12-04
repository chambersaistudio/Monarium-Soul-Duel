if(location.pathname.startsWith('/admin/frames'))import('./frame-editor.js');else if(location.pathname.startsWith('/admin/moves'))import('./move-pool.js');else import('./main.js');
