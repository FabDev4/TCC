 let tl = gsap.timeline({ repeat: -1, repeatDelay: 1 }); // Repete infinito // tempo de demora para repetir o código

        tl.to(".quadrado", { 
            x: 500,                    // 1️⃣ PRIMEIRO: 200px DIREITA
            duration: 2, 
            backgroundColor: "orange"
        })
        .to(".quadrado", { 
            y: -200,                   // 2️⃣ DEPOIS: 200px CIMA
            duration: 2, 
            backgroundColor: "red"
        })
        .to(".quadrado", { 
            x: 0, y: 0,                // 3️⃣ VOLTA posição inicial
            backgroundColor: "#4ecdc4",
            duration: 2
        });

         let tl1 = gsap.timeline({ repeat: -1, repeatDelay: 1 }); // Repete infinito // tempo de demora para repetir o código

        tl1.to(".quadrado1", { 
            x: 500,                    // 1️⃣ PRIMEIRO: 200px DIREITA
            duration: 3, 
            backgroundColor: "orange"
        })
        .to(".quadrado1", { 
            y: -200,                   // 2️⃣ DEPOIS: 200px CIMA
            duration: 3, 
            backgroundColor: "red"
        })
        .to(".quadrado1", { 
            x: 0, y: 0,                // 3️⃣ VOLTA posição inicial
            backgroundColor: "#4ecdc4",
            duration: 3
        });

         let tl2 = gsap.timeline({ repeat: -1, repeatDelay: 2 }); // Repete infinito // tempo de demora para repetir o código

        tl2.to(".quadrado2", { 
            x: 500,                    // 1️⃣ PRIMEIRO: 200px DIREITA
            duration: 5, 
            backgroundColor: "orange"
        })
        .to(".quadrado2", { 
            y: -200,                   // 2️⃣ DEPOIS: 200px CIMA
            duration: 5, 
            backgroundColor: "red"
        })
        .to(".quadrado2", { 
            x: 0, y: 0,                // 3️⃣ VOLTA posição inicial
            backgroundColor: "#4ecdc4",
            duration: 5
        });