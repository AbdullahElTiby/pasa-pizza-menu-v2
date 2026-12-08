const res = await fetch('https://raw.githubusercontent.com/AbdullahElTiby/pasa-pizza-menu-main/refs/heads/master/index.html');
console.log(await res.text());
