// método map()

const numeros = [1, 2, 3];

const dobrados = numeros.map(n => n * 2);

console.log(dobrados);


// método forEach()

numeros.forEach(n => {
    console.log(n);
});


// for...of

for (const n of numeros) {
    console.log(n);
};