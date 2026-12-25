grep -n 'subj-row' mnu/app.js | head -6
echo '=== sr-ico usage ==='
grep -n 'sr-ico' mnu/app.js | head -4
echo '=== greeting ==='
grep -n 'greet' mnu/app.js | head -6
echo '=== subj rows in sidebar ==='
sed -n '270,284p' mnu/app.js
