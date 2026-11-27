# Uso: python -m app.db.seed  (idempotente)
from sqlmodel import Session, select
from app.core.database import create_all_tables, session_factory
from app.core.security import hash_password
from app.modules.categorias.models import Categoria
from app.modules.productos.models import Producto
from app.modules.usuarios.models import Usuario

ADMIN = {
    "username": "admin",
    "full_name": "Administrador",
    "email": "admin@example.com",
    "password": "Admin1234!",
}

CATEGORIAS = [
    {"nombre": "Hamburguesas","descripcion": "Hamburguesas de la casa"},
    {"nombre": "Pizzas","descripcion": "Pizzas a la piedra"},
    {"nombre": "Bebidas","descripcion": "Bebidas varias"},
]

PRODUCTOS = [
    {"categoria": "Hamburguesas","nombre": "Hamburguesa comun","descripcion": "Carne, lechuga y tomate, con porcion de papas fritas","precio_base": 12000,"stock": 20},
    {"categoria": "Hamburguesas","nombre": "Hamburguesa doble con queso cheddar", "descripcion": "Doble carne y cheddar, con porcion de papas fritas","precio_base": 15000,"stock": 15},
    {"categoria": "Hamburguesas","nombre": "Hamburguesa de pollo","descripcion": "Medallón de pollo,con porcion de papas fritas","precio_base": 10000,"stock": 10},
    {"categoria": "Pizzas","nombre": "Pizza muzzarella","descripcion": "Salsa de tomate y muzzarella","precio_base": 16500, "stock": 12},
    {"categoria": "Pizzas","nombre": "Pizza napolitana","descripcion": "Muzzarella, tomate y ajo", "precio_base": 18500, "stock": 10},
    {"categoria": "Bebidas","nombre": "Gaseosa 500 ml","descripcion": "Línea coca cola","precio_base": 2000,  "stock": 50},
    {"categoria": "Bebidas","nombre": "Agua mineral 500 ml","descripcion": "Sin gas","precio_base": 1700,  "stock": 40},
    {"categoria": "Bebidas","nombre": "Cerveza artesanal 473 ml","descripcion": "Rubia","precio_base": 4500,  "stock": 30},
]


def seed_admin(session: Session) -> None:
    existente = session.exec(select(Usuario).where(Usuario.username == ADMIN["username"])).first()
    if existente:
        print(f"  [=] Ya existe el usuario {ADMIN['username']}")
        return
    session.add(Usuario(
        username=ADMIN["username"],
        full_name=ADMIN["full_name"],
        email=ADMIN["email"],
        hashed_password=hash_password(ADMIN["password"]),
        role="admin",
    ))
    print(f"  [+] Creado {ADMIN['username']} / {ADMIN['password']} (rol=admin)")


def seed_categorias(session: Session) -> dict[str, int]:
    ids: dict[str, int] = {}
    for data in CATEGORIAS:
        categoria = session.exec(select(Categoria).where(Categoria.nombre == data["nombre"])).first()
        if categoria:
            print(f"  [=] Ya existe la categoría {data['nombre']}")
        else:
            categoria = Categoria(**data)
            session.add(categoria)
            session.flush()  # genera el id para asignarlo a los productos
            print(f"  [+] Creada la categoría {data['nombre']}")
        ids[categoria.nombre] = categoria.id
    return ids


def seed_productos(session: Session, categoria_ids: dict[str, int]) -> None:
    for data in PRODUCTOS:
        existente = session.exec(select(Producto).where(Producto.nombre == data["nombre"])).first()
        if existente:
            print(f"  [=] Ya existe el producto {data['nombre']}")
            continue
        session.add(Producto(
            categoria_id=categoria_ids[data["categoria"]],
            nombre=data["nombre"],
            descripcion=data["descripcion"],
            precio_base=data["precio_base"],
            stock=data["stock"],
        ))
        print(f"  [+] Creado el producto {data['nombre']}")


def run() -> None:
    print("=== Seed Food Store ===")
    create_all_tables()
    with session_factory() as session:
        seed_admin(session)
        categoria_ids = seed_categorias(session)
        seed_productos(session, categoria_ids)
        session.commit()


if __name__ == "__main__":
    run()