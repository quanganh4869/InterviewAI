from typing import Any, Callable, Sequence

from fastapi import APIRouter, params
from fastapi.routing import APIRoute


class VersionedAPIRouter(APIRouter):
    """
    APIRouter supporting @api_version(major, minor) across both legacy FastAPI
    and FastAPI >=0.130/0.165 (where include_router uses lazy _IncludedRouter).
    """

    def add_api_route(self, path: str, endpoint: Callable, *args, **kwargs):
        version = getattr(endpoint, "__version__", None)
        if version and not path.startswith(f"/{version}/") and path != f"/{version}":
            path = f"/{version}{path}"

            existing_tags = list(kwargs.get("tags") or [])
            combined_tags = [
                tag if tag.endswith(f" - {version.replace('_', '.')}") else f"{tag} - {version.replace('_', '.')}"
                for tag in existing_tags
            ]
            kwargs["tags"] = combined_tags

        super().add_api_route(path, endpoint, *args, **kwargs)

    def include_router(
        self,
        router: APIRouter,
        *,
        prefix: str = "",
        tags: list[Any] | None = None,
        dependencies: Sequence[params.Depends] | None = None,
        responses: dict[int | str, dict[str, Any]] | None = None,
        deprecated: bool | None = None,
        include_in_schema: bool = True,
        **kwargs,
    ) -> None:
        has_versioned_routes = any(
            isinstance(r, APIRoute) and getattr(r.endpoint, "__version__", None)
            for r in router.routes
        )
        if not has_versioned_routes:
            super().include_router(
                router,
                prefix=prefix,
                tags=tags,
                dependencies=dependencies,
                responses=responses,
                deprecated=deprecated,
                include_in_schema=include_in_schema,
                **kwargs,
            )
            return

        base_deps = list(router.dependencies or []) + list(dependencies or [])
        base_tags = list(tags or []) + list(router.tags or [])
        base_responses = {**(router.responses or {}), **(responses or {})}

        for route in router.routes:
            if isinstance(route, APIRoute):
                combined_path = f"{prefix}{route.path}"
                combined_tags = list(dict.fromkeys(base_tags + list(route.tags or [])))
                combined_deps = base_deps + list(route.dependencies or [])
                combined_responses = {**base_responses, **(route.responses or {})}
                self.add_api_route(
                    combined_path,
                    route.endpoint,
                    response_model=route.response_model,
                    status_code=route.status_code,
                    tags=combined_tags,
                    dependencies=combined_deps,
                    summary=route.summary,
                    description=route.description,
                    response_description=route.response_description,
                    responses=combined_responses,
                    deprecated=route.deprecated if route.deprecated is not None else deprecated,
                    methods=list(route.methods or []),
                    operation_id=route.operation_id,
                    response_model_include=route.response_model_include,
                    response_model_exclude=route.response_model_exclude,
                    response_model_by_alias=route.response_model_by_alias,
                    response_model_exclude_unset=route.response_model_exclude_unset,
                    response_model_exclude_defaults=route.response_model_exclude_defaults,
                    response_model_exclude_none=route.response_model_exclude_none,
                    include_in_schema=route.include_in_schema and include_in_schema,
                    response_class=route.response_class,
                    name=route.name,
                )
            else:
                self.routes.append(route)
