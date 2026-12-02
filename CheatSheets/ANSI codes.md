## Color codes

| Color          | Foreground | Background |     |
| -------------- | ---------- | ---------- | --- |
| Black          | \033[0;30m | \033[0;40m |     |
| Red            | \033[0;31m | \033[0;41m |     |
| Green          | \033[0;32m | \033[0;42m |     |
| Yellow         | \033[0;33m | \033[0;43m |     |
| Blue           | \033[0;34m | \033[0;44m |     |
| Magenta        | \033[0;35m | \033[0;45m |     |
| Cyan           | \033[0;36m | \033[0;46m |     |
| White          | \033[0;37m | \033[0;47m |     |
| Bright Black   | \033[1;30m | \033[1;40m |     |
| Bright Red     | \033[1;31m | \033[1;41m |     |
| Bright Green   | \033[1;32m | \033[1;42m |     |
| Bright Yellow  | \033[1;33m | \033[1;43m |     |
| Bright Blue    | \033[1;34m | \033[1;44m |     |
| Bright Magenta | \033[1;35m | \033[1;45m |     |
| Bright Cyan    | \033[1;36m | \033[1;46m |     |
| Bright White   | \033[1;37m | \033[1;47m |     |


currently this is the part of the jinja template that renders the project timeline:
<div id="timeline-container">
    <div id="toggle-timeline" aria-label="Toggle Timeline">
        <span class="arrow">&#x25BC;</span>
    </div>
    <div class="timeline-header">
        <div class="timeline-title-container">
            <h3>Shot Timeline</h3>
            <div id="progress-container">
                <div id="progress-bar"></div>
            </div>
            <div class="load_container" id="load_container">
                <div class="loader2"></div>
                <div class="load_text">Generating your images</div>
            </div>
        </div>
        <!-- <button id="character-gen-button" onclick="genCharacters()"><i class="fas fa-sync-alt"></i> Generate Characters</button> -->
        <button id="regen-button" onclick="regenImages()" {% if not is_authorized %}disabled="disabled"{% endif %}>
            <i class="fas fa-sync-alt"></i> Regenerate Shots
        </button>
    </div>
    <div id="timeline" class="timeline">
        <div id="shot-data"
             data-num-shots="{{ num_shots }}">
        </div>
        {% if shots %}
            <div class="add-shot-button" onclick="addShot(null, {{ shots[0].number if shots else 1 }})">+</div>
            {% for shot in shots %}
                <div class="shot-container {% if shot.locked %}shot-locked{% endif %}" id="shot-{{ shot.number }}">
                    <button class="delete" onclick="event.stopPropagation(); delete_shot({{ shot.id }})">&times;
                    </button>
                    <a href="{{ url_for('shot_management.shot_detail', shot_num=shot.number) }}"
                       style="text-decoration: none;">
                        <div class="shot">
                            <div class="shot-image" id="image-{{ shot.number }}">
                                {#                                    <img alt="Gen image for {{shot.main_image.prompt}}" src="{{shot.main_image.link}}">#}
                                <img alt="Gen image for {{ shot.main_image.prompt }}"
                                     src="{{ shot.main_image.presigned_url }}">
                                <span class="shot-label">Shot {{ shot.number }}</span>
                            </div>
                            <div class="image-loader" id="image-loader-{{ shot.number }}">
                                <div class="loader2"></div>
                            </div>
                            <div class="shot-description">{{ shot.description }}</div>
                        </div>
                    </a>
                    <button class="lock-button" onclick="toggleLock({{ shot.id }}, {{ shot.number }})"
                            data-locked="{{ shot.locked|lower }}">
                        <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none"
                             stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                            {% if shot.locked %}
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                                <path d="M7 11V7a5 5 0 0 1 10 0v4"></path>
                            {% else %}
                                <rect x="3" y="11" width="18" height="11" rx="2" ry="2"></rect>
                                <path d="M7 11V7a5 5 0 0 1 9.9-1"></path>
                            {% endif %}
                        </svg>
                    </button>
                </div>
                <div class="add-shot-button"
                     onclick="addShot({{ shot.number }}, {{ shots[loop.index].number if not loop.last else 'null' }})">+
                </div>
            {% endfor %}
        {% endif %}
    </div>
</div>
