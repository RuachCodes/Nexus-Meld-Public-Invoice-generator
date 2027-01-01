 document.title='Dashboard | NexusMeld Tool';
 el('intro').innerHTML='<h1>Welcome back, <em id="user"></em></h1><p>Here’s your wallet activity and shortcuts.</p>';
 if(dash)el('user').textContent=name.match(/\(@([^)]+)\)$/)?.[1]||name.split(' ')[0];

