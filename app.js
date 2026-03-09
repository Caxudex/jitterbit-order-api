const express = require("express");
const db = require("./db");

const app = express();
app.use(express.json());

app.get("/", (req, res) => {
    res.send("API de pedidos Jitterbit funcionando corretamente!");
});

/* Criação do pedido */
app.post("/order", async(req, res) => {

    try {

        const data = req.body;

        const mapped = {
            orderId: data.numeroPedido,
            value: data.valorTotal,
            creationDate: new Date(data.dataCriacao),
            items: data.items.map(i => ({
                productId: parseInt(i.idItem),
                quantity: i.quantidadeItem,
                price: i.valorItem
            }))
        };

        await db.query(
            'INSERT INTO "Order"(orderId,value,creationDate) VALUES($1,$2,$3)', [mapped.orderId, mapped.value, mapped.creationDate]
        );

        for (const item of mapped.items) {
            await db.query(
                "INSERT INTO Items(orderId,productId,quantity,price) VALUES($1,$2,$3,$4)", [mapped.orderId, item.productId, item.quantity, item.price]
            );
        }

        res.status(201).json(mapped);

    } catch (err) {
        res.status(500).json({ error: err.message });
    }

});

/* Listar pedidos */
app.get("/order/list", async(req, res) => {

    const orders = await db.query('SELECT * FROM "Order"');

    res.json(orders.rows);

});


/* Consulta o pedido */
app.get("/order/:id", async(req, res) => {

    const id = req.params.id;

    const order = await db.query(
        'SELECT * FROM "Order" WHERE orderId=$1', [id]
    );

    if (order.rows.length === 0) {
        return res.status(404).json({ message: "Pedido não encontrado" });
    }

    const items = await db.query(
        "SELECT * FROM Items WHERE orderId=$1", [id]
    );

    res.json({
        order: order.rows[0],
        items: items.rows
    });

});


/* Atualizar pedido */
app.put("/order/:id", async(req, res) => {

    const id = req.params.id;
    const { value } = req.body;

    await db.query(
        'UPDATE "Order" SET value=$1 WHERE orderId=$2', [value, id]
    );

    res.json({ message: "Pedido atualizado" });

});


/* Deletar pedido */
app.delete("/order/:id", async(req, res) => {

    const id = req.params.id;

    await db.query("DELETE FROM Items WHERE orderId=$1", [id]);
    await db.query('DELETE FROM "Order" WHERE orderId=$1', [id]);

    res.json({ message: "Pedido removido" });

});

app.listen(3000, () => {
    console.log("API rodando na porta 3000");
});