router.get("/", (req, res) => {
    db.all(`
        SELECT
            id,
            full_name,
            username,
            email,
            role,
            avatar,
            active,
            last_login,
            created_at
        FROM users
        ORDER BY id ASC
    `, [], (err, rows) => {

        if(err){
            return res.status(500).json(err);
        }

        res.json(rows);

    });
});