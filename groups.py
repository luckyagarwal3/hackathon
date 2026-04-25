from extensions import db
from flask import Blueprint, render_template, redirect, url_for, request, flash
from flask_login import login_required, current_user
from models import Group, Membership

groups_bp = Blueprint('groups', __name__)

@groups_bp.route('/groups/create', methods=['GET', 'POST'])
@login_required
def create_group():
    if request.method == 'POST':
        subject = request.form['subject']
        group = Group(subject=subject, creator_id=current_user.id)
        db.session.add(group)
        db.session.commit()
        flash('Group created!')
        return redirect(url_for('index'))
    return render_template('create_group.html')

@groups_bp.route('/groups/join/<int:group_id>')
@login_required
def join_group(group_id):
    group = Group.query.get_or_404(group_id)
    if Membership.query.filter_by(user_id=current_user.id, group_id=group_id).first():
        flash('Already a member!')
    else:
        membership = Membership(user_id=current_user.id, group_id=group_id)
        db.session.add(membership)
        db.session.commit()
        flash('Joined group!')
    return redirect(url_for('index'))

@groups_bp.route('/groups')
@login_required
def list_groups():
    groups = Group.query.all()
    return render_template('groups.html', groups=groups)
