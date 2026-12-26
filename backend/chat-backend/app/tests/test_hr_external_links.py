import sys
from pathlib import Path

APP_DIR = Path(__file__).resolve().parents[1]
if str(APP_DIR) not in sys.path:
    sys.path.insert(0, str(APP_DIR))

import pytest
from services.hr_external_links import HrExternalLinksStore, detect_platform_from_url


def test_detect_platform_from_url_recognizes_major_recruitment_channels():
    assert detect_platform_from_url("https://www.facebook.com/groups/itjobs/posts/12345") == "facebook"
    assert detect_platform_from_url("https://www.linkedin.com/jobs/view/99887766") == "linkedin"
    assert detect_platform_from_url("https://itviec.com/it-jobs/senior-react-developer") == "itviec"
    assert detect_platform_from_url("https://www.topcv.vn/viec-lam/nhan-vien-kinh-doanh/123.html") == "topcv"
    assert detect_platform_from_url("https://careers.mycompany.io/openings/1") == "other"


def test_hr_external_links_crud_and_validation():
    store = HrExternalLinksStore(persist=False)

    with pytest.raises(ValueError, match="URL hợp lệ"):
        store.create_link(
            job_posting_id=1,
            job_posting_title="Frontend Developer",
            post_url="not-a-valid-url",
        )

    created = store.create_link(
        job_posting_id=3,
        job_posting_title="Frontend Developer",
        post_url="https://itviec.com/it-jobs/frontend-dev-123",
        post_title="Chiến dịch tuyển Frontend Q1",
        auto_send_test_link=True,
        hr_email="hr@example.test",
    )
    assert created["platform"] == "itviec"
    assert created["auto_send_test_link"] is True
    assert "/viec-lam/3?source=itviec&ref=" in created["test_invite_path"]

    updated = store.update_link(
        created["id"],
        auto_send_test_link=False,
        status="paused",
    )
    assert updated is not None
    assert updated["auto_send_test_link"] is False
    assert updated["status"] == "paused"

    assert len(store.list_links(platform="itviec")) == 1
    assert len(store.list_links(platform="linkedin")) == 0
    assert store.delete_link(created["id"]) is True
    assert store.list_links() == []
