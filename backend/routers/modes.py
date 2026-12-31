from fastapi import APIRouter, HTTPException
from typing import Dict, Any

from backend.config.modes_config import get_all_mode_configs, get_mode_config

router = APIRouter(prefix="/api/modes", tags=["Practice Modes"])

@router.get("", response_model=Dict[str, Any])
@router.get("/", response_model=Dict[str, Any])
def get_all_modes():
    """
    Returns the centralized mode configurations for all 6 practice modes.
    Used by frontend to automatically set environment, audience, behavior, and question strategy.
    """
    return get_all_mode_configs()

@router.get("/{mode_id}", response_model=Dict[str, Any])
def get_mode_details(mode_id: str):
    """
    Returns backend configuration for a single selected practice mode.
    """
    configs = get_all_mode_configs()
    norm_id = mode_id.lower().strip()
    if norm_id not in configs:
        raise HTTPException(status_code=404, detail=f"Practice mode '{mode_id}' not found.")
    return get_mode_config(norm_id)
