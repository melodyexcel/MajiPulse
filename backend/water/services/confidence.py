
from datetime import timedelta
from collections import Counter

from django.utils import timezone

from water.models import WaterReport


def calculate_confidence(neighbourhood):
    now = timezone.now()
    cutoff = now - timedelta(days=7)

    # Only count authenticated contributors.
    reports = list(
        WaterReport.objects.filter(
            neighbourhood=neighbourhood,
            reporter__isnull=False,
            last_checked__gte=cutoff,
            last_checked__lte=now,
        ).select_related('reporter').order_by('-last_checked', '-created_at')
    )

    # No usable evidence
    if not reports:
        return {
            'status': 'unknown',
            'confidence_score': 0,
            'confidence_level': 'insufficient data',
            'report_count': 0,
            'contributor_count': 0,
        }

    # Keep only the latest report from each contributor.
    latest_by_reporter = {}

    for report in reports:
        reporter_id = report.reporter_id

        if reporter_id not in latest_by_reporter:
            latest_by_reporter[reporter_id] = report

    evidence = list(latest_by_reporter.values())

    # Determine the most commonly reported condition.
    statuses = Counter(
        report.availability for report in evidence
    )

    highest_count = max(statuses.values())

    # If there is a tie, use the most recent tied report.
    winning_statuses = {
        status for status, count in statuses.items()
        if count == highest_count
    }

    latest_report = max(
        (
            report for report in evidence
            if report.availability in winning_statuses
        ),
        key=lambda report: report.last_checked
    )

    status = latest_report.availability

    # 1. Recency: maximum 40 points.
    age = now - latest_report.last_checked
    hours_old = age.total_seconds() / 3600

    if hours_old <= 6:
        recency_score = 40
    elif hours_old <= 24:
        recency_score = 32
    elif hours_old <= 72:
        recency_score = 20
    else:
        recency_score = 8

    # 2. Agreement: maximum 30 points.
    agreement_score = (
        highest_count / len(evidence)
    ) * 30

    # 3. Independent contributors: maximum 20 points.
    contributor_score = min(len(evidence) / 5, 1) * 20

    # 4. Verification: maximum 20 points.
    verified_count = sum(
        1 for report in evidence if report.is_verified
    )

    verification_score = (
        verified_count / len(evidence)
    ) * 20

    # 5. Completeness: maximum 10 points.
    complete_count = sum(
        1 for report in evidence
        if report.observation.strip()
    )

    completeness_score = (
        complete_count / len(evidence)
    ) * 10

    raw_score = (
        recency_score
        + agreement_score
        + contributor_score
        + verification_score
        + completeness_score
    )

    score = round((raw_score / 120) * 100)

    if score >= 75:
        level = 'high'
    elif score >= 45:
        level = 'moderate'
    else:
        level = 'low'

    return {
        'status': status,
        'confidence_score': score,
        'confidence_level': level,
        'report_count': len(evidence),
        'contributor_count': len(evidence),
        'recency_score': round(recency_score),
        'agreement_score': round(agreement_score),
        'contributor_score': round(contributor_score),
        'verification_score': round(verification_score),
        'completeness_score': round(completeness_score),
    }
 
