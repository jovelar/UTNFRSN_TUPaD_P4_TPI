from datetime import datetime

from sqlmodel import Session, col, func, select

from app.core.base_repository import BaseRepository
from app.modules.pedidos.models import Pedido


class PedidoRepository(BaseRepository[Pedido]):

    def __init__(self, session: Session):
        super().__init__(Pedido, session)

    def _paginar(self, filtros: list, skip: int, limit: int) -> tuple[list[Pedido], int]:
        total = self.session.exec(select(func.count()).select_from(Pedido).where(*filtros)).one()
        items = self.session.exec(
            select(Pedido).where(*filtros).order_by(col(Pedido.id).desc()).offset(skip).limit(limit)
        ).all()
        return list(items), total

    def list_by_usuario(
        self, usuario_id: int, estado: str | None, skip: int, limit: int
    ) -> tuple[list[Pedido], int]:
        filtros = [col(Pedido.usuario_id) == usuario_id]
        if estado:
            filtros.append(col(Pedido.estado) == estado)
        return self._paginar(filtros, skip, limit)

    def list_paginado(self, estado: str | None, skip: int, limit: int) -> tuple[list[Pedido], int]:
        filtros = []
        if estado:
            filtros.append(col(Pedido.estado) == estado)
        return self._paginar(filtros, skip, limit)

    def count_by_estado(self, estado: str) -> int:
        return self.session.exec(
            select(func.count()).select_from(Pedido).where(col(Pedido.estado) == estado)
        ).one()

    def count_desde(self, desde: datetime) -> int:
        return self.session.exec(
            select(func.count()).select_from(Pedido).where(col(Pedido.created_at) >= desde)
        ).one()

    def sum_total_by_estado(self, estado: str) -> float:
        return self.session.exec(
            select(func.coalesce(func.sum(Pedido.total), 0)).where(col(Pedido.estado) == estado)
        ).one()