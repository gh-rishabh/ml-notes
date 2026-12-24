// Sliders for part 2 (prediction) and part 3 (the line).
{
const $ = (id) => document.getElementById(id);
const num = (v) => String(v).replace('-', '−');
if ($('predict')) {
  const draw = () => {
    const iq = +$('iq').value, cgpa = +$('cgpa').value, bias = +$('bias').value;
    const z = Math.round((iq + 2 * cgpa + bias) * 10) / 10, yes = z >= 0;
    document.querySelector('output[for=iq]').value = iq;
    document.querySelector('output[for=cgpa]').value = cgpa.toFixed(1);
    document.querySelector('output[for=bias]').value = num(bias);
    $('s1').textContent = iq; $('s2').textContent = (2 * cgpa).toFixed(1); $('s3').textContent = num(bias); $('z').textContent = num(z);
    $('answer').textContent = yes ? 'z ≥ 0, so 1: placed' : 'z < 0, so 0: not placed';
    $('answer').classList.toggle('no', !yes);
  };
  $('predict').oninput = draw;
  $('reset').onclick = () => { $('predict').reset(); draw(); };
  draw();
}
if ($('line')) {
  // The sample line runs corner to corner: IQ 60 to 140 across, CGPA 0 to 10 up.
  const draw = () => {
    const iq = +$('lx').value, cgpa = +$('ly').value, u = (iq - 60) / 80, v = cgpa / 10, yes = u + v - 1 >= -1e-9;
    const cx = 24 + u * 294, cy = 266 - v * 240;
    $('star').setAttribute('d', 'M' + Array.from({ length: 10 }, (_, i) => { const r = i % 2 ? 7 : 15, a = -Math.PI / 2 + i * Math.PI / 5; return (cx + r * Math.cos(a)).toFixed(1) + ' ' + (cy + r * Math.sin(a)).toFixed(1); }).join(' L') + 'Z');
    document.querySelector('output[for=lx]').value = iq;
    document.querySelector('output[for=ly]').value = cgpa.toFixed(1);
    $('side').textContent = yes ? 'Above the line: placed (1)' : 'Below the line: not placed (0)';
    $('side').classList.toggle('no', !yes);
  };
  $('line').oninput = draw;
  draw();
}
}
