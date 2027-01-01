views.plans={cols:['Customer','Plan','Paid','Expires','Used · photo / invoice'],row:(r,user)=>[user,esc(r.tier),money(r.cost),date(r.expires),r.photo+' / '+r.invoice]};
